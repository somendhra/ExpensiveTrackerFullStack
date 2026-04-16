import { useState, useEffect } from 'react'
import { profileAPI, occupationAPI } from '../services/api'
import { User, Mail, Lock, Save, Eye, EyeOff, Globe, Briefcase, Users, Shield } from 'lucide-react'
import toast from 'react-hot-toast'
import { COUNTRIES } from '../utils/currency'
import { useAuth } from '../contexts/AuthContext'

function Profile() {
  const { user } = useAuth()
  const [profile, setProfile] = useState({
    username: '',
    email: '',
    firstName: '',
    lastName: '',
    country: '',
    occupationId: null,
    isOAuthUser: false,
    userGroup: null
  })
  const [initialOccupationId, setInitialOccupationId] = useState(null)
  const [occupations, setOccupations] = useState([])
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  useEffect(() => {
    console.log('Profile component mounted')
    fetchProfile()
    fetchOccupations()
  }, [])

  const fetchProfile = async () => {
    try {
      const response = await profileAPI.get()
      console.log('Fetched profile:', response.data)
      console.log('Is OAuth User:', response.data.isOAuthUser)
      const profileData = {
        ...profile,
        ...response.data,
        occupationId: response.data.occupationId || null,
        isOAuthUser: response.data.isOAuthUser || false
      }
      setProfile(profileData)
      console.log('Profile state set:', profileData)
      setInitialOccupationId(response.data.occupationId || null)
    } catch (error) {
      console.error('Failed to load profile:', error)
      toast.error('Failed to load profile')
    } finally {
      setLoading(false)
    }
  }
  
  const fetchOccupations = async () => {
    try {
      const response = await occupationAPI.getAll()
      console.log('Fetched occupations:', response.data)
      setOccupations(response.data || [])
    } catch (error) {
      console.error('Failed to load occupations:', error)
      toast.error('Failed to load occupations')
    }
  }

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    
    // Prevent duplicate submissions
    if (saving) {
      console.log('Already saving, preventing duplicate submission')
      return
    }
    
    setSaving(true)
    
    try {
      // Check if occupation changed BEFORE updating profile
      const occupationChanged = initialOccupationId !== profile.occupationId
      const hasNewOccupation = profile.occupationId !== null
      
      console.log('Occupation changed:', occupationChanged, 'Initial:', initialOccupationId, 'New:', profile.occupationId)
      
      // Update profile
      const updateResponse = await profileAPI.update(profile)
      const newProfile = {
        ...profile,
        ...updateResponse.data,
        occupationId: updateResponse.data.occupationId || null
      }
      setProfile(newProfile)
      
      // If occupation changed and a new occupation was selected, regenerate categories
      if (occupationChanged && hasNewOccupation) {
        try {
          console.log('Updating occupation categories for occupation ID:', newProfile.occupationId)
          
          // Show loading toast
          const loadingToast = toast.loading('Updating occupation categories...')
          
          const occupationResponse = await occupationAPI.updateUserOccupation(newProfile.occupationId)
          console.log('Occupation update response:', occupationResponse)
          
          // Dismiss loading toast
          toast.dismiss(loadingToast)
          
          setInitialOccupationId(newProfile.occupationId)
          toast.success('Profile updated! Your categories have been refreshed based on your new occupation. Go to Categories page to see them.', {
            duration: 5000
          })
        } catch (err) {
          console.error('Failed to update categories:', err)
          console.error('Error details:', err.response?.data)
          const errorMessage = err.response?.data?.message || 'Failed to update categories'
          toast.error(`Profile updated, but ${errorMessage}. Please try again.`)
        }
      } else {
        setInitialOccupationId(newProfile.occupationId)
        toast.success('Profile updated successfully!')
      }
      
      // Automatically refresh profile data
      await fetchProfile()
    } catch (error) {
      console.error('Profile update error:', error)
      toast.error(error.response?.data?.message || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match')
      return
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters long')
      return
    }

    setSaving(true)
    try {
      const requestData = {
        newPassword: passwordForm.newPassword
      }
      
      // Only include currentPassword if user is not OAuth or if they provided it
      if (!profile.isOAuthUser || passwordForm.currentPassword) {
        requestData.currentPassword = passwordForm.currentPassword
      }
      
      await profileAPI.changePassword(requestData)
      
      if (profile.isOAuthUser) {
        toast.success('Password set successfully! You can now login with email and password.')
        // Update profile to reflect that user is no longer OAuth-only
        setProfile({ ...profile, isOAuthUser: false })
      } else {
        toast.success('Password changed successfully')
      }
      
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="profile-wrapper">
      <div className="profile-background">
        <div className="profile-orb profile-orb-1"></div>
        <div className="profile-orb profile-orb-2"></div>
        <div className="profile-orb profile-orb-3"></div>
      </div>
      
      <div className="space-y-6 relative z-10">
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 bg-clip-text text-transparent drop-shadow-sm">User Profile</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Information */}
        <div className="card bg-white/90 backdrop-blur-sm border-2 border-indigo-200 shadow-xl hover:shadow-2xl transition-all duration-300">
          <div className="flex items-center mb-6">
            <div className="p-2 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg mr-3">
              <User size={24} className="text-indigo-600" />
            </div>
            <h2 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Profile Information</h2>
          </div>
          
          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <input
                type="text"
                value={profile.username || ''}
                onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                className="w-full border-2 border-indigo-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gradient-to-r from-indigo-50 to-purple-50 transition-all duration-200"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Mail size={16} className="inline mr-1" />
                Email
              </label>
              <input
                type="email"
                value={profile.email || ''}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full border-2 border-indigo-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gradient-to-r from-indigo-50 to-purple-50 transition-all duration-200"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  First Name
                </label>
                <input
                  type="text"
                  value={profile.firstName || ''}
                  onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                  className="w-full border-2 border-indigo-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gradient-to-r from-indigo-50 to-purple-50 transition-all duration-200"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name
                </label>
                <input
                  type="text"
                  value={profile.lastName || ''}
                  onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                  className="w-full border-2 border-indigo-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gradient-to-r from-indigo-50 to-purple-50 transition-all duration-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Globe size={16} className="inline mr-1" />
                Country (Currency Display)
              </label>
              <select
                value={profile.country || 'India'}
                onChange={(e) => setProfile({ ...profile, country: e.target.value })}
                className="w-full border-2 border-indigo-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gradient-to-r from-indigo-50 to-purple-50 transition-all duration-200"
                required
              >
                {COUNTRIES.map(country => (
                  <option key={country} value={country}>{country}</option>
                ))}
              </select>
              <p className="mt-1 text-xs text-gray-500">
                Changing your country will update the currency symbol used throughout the app
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Briefcase size={16} className="inline mr-1" />
                Occupation
                {profile.userGroup && (
                  <span className="ml-2 text-xs bg-gradient-to-r from-indigo-400 to-blue-400 text-white px-2 py-0.5 rounded-full">
                    <Users size={10} className="inline mr-1" />
                    Group Managed
                  </span>
                )}
              </label>
              <select
                value={profile.occupationId || ''}
                onChange={(e) => setProfile({ ...profile, occupationId: e.target.value ? Number(e.target.value) : null })}
                className="w-full border-2 border-indigo-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gradient-to-r from-indigo-50 to-purple-50 transition-all duration-200"
                disabled={profile.userGroup != null}
              >
                <option value="">Select occupation (optional)</option>
                {occupations && occupations.length > 0 ? (
                  occupations.map(occupation => (
                    <option key={occupation.id} value={occupation.id}>
                      {occupation.name}
                    </option>
                  ))
                ) : (
                  <option value="" disabled>Loading occupations...</option>
                )}
              </select>
              {profile.userGroup ? (
                <div className="mt-2 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-indigo-500 rounded-lg">
                  <div className="flex items-start gap-2">
                    <Shield size={16} className="text-indigo-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-indigo-900">
                        Your occupation is managed by your admin
                      </p>
                      <p className="text-xs text-indigo-700 mt-1">
                        As a member of <span className="font-semibold">{profile.userGroup.name || 'a user group'}</span>, 
                        your occupation and related expense categories are automatically synchronized with your admin's settings.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-2 p-3 bg-gradient-to-r from-amber-50 to-orange-50 border-l-4 border-orange-500 rounded-lg">
                  <div className="flex items-start gap-2">
                    <Briefcase size={16} className="text-orange-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-orange-900">
                        Occupation-specific categories
                      </p>
                      <p className="text-xs text-orange-700 mt-1">
                        Selecting or changing your occupation will automatically generate relevant expense categories tailored to your profession. 
                        Old occupation categories will be replaced with new ones.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 px-4 rounded-lg hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 flex items-center justify-center shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300"
            >
              {saving ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              ) : (
                <Save size={16} className="mr-2" />
              )}
              Update Profile
            </button>
          </form>
        </div>

        {/* Change Password */}
        <div className="card bg-white/90 backdrop-blur-sm border-2 border-purple-200 shadow-xl hover:shadow-2xl transition-all duration-300">
          <div className="flex items-center mb-6">
            <div className="p-2 bg-gradient-to-br from-purple-100 to-blue-100 rounded-lg mr-3">
              <Lock size={24} className="text-purple-600" />
            </div>
            <h2 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              {profile.isOAuthUser ? 'Set Password' : 'Change Password'}
            </h2>
          </div>
          
          {profile.isOAuthUser && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
              <strong>Google Account:</strong> Set a password to enable email/password login in addition to Google Sign-In.
            </div>
          )}
          
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            {!profile.isOAuthUser && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    className="w-full border-2 border-purple-200 rounded-lg px-4 py-2.5 pr-10 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-gradient-to-r from-purple-50 to-blue-50 transition-all duration-200"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                New Password
              </label>
              <div className="relative">
                <input
                  type={showNewPassword ? "text" : "password"}
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  className="w-full border-2 border-purple-200 rounded-lg px-4 py-2.5 pr-10 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-gradient-to-r from-purple-50 to-blue-50 transition-all duration-200"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  className="w-full border-2 border-purple-200 rounded-lg px-4 py-2.5 pr-10 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-gradient-to-r from-purple-50 to-blue-50 transition-all duration-200"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-4 rounded-lg hover:from-purple-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50 flex items-center justify-center shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300"
            >
              {saving ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              ) : (
                <Lock size={16} className="mr-2" />
              )}
              {profile.isOAuthUser ? 'Set Password' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>
      </div>
      
      <style>{`
        .profile-wrapper {
          position: relative;
          min-height: 100vh;
          padding-bottom: 2rem;
        }
        
        .profile-background {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 25%, #EDE9FE 50%, #DBEAFE 75%, #E0E7FF 100%);
          z-index: -1;
          overflow: hidden;
        }
        
        .profile-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(70px);
          opacity: 0.35;
          animation: float-profile 26s ease-in-out infinite;
        }
        
        .profile-orb-1 {
          width: 460px;
          height: 460px;
          background: linear-gradient(135deg, #6366F1 0%, #818CF8 100%);
          top: -80px;
          left: -100px;
          animation-delay: 0s;
        }
        
        .profile-orb-2 {
          width: 420px;
          height: 420px;
          background: linear-gradient(135deg, #A855F7 0%, #C084FC 100%);
          top: 35%;
          right: -100px;
          animation-delay: -9s;
        }
        
        .profile-orb-3 {
          width: 390px;
          height: 390px;
          background: linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%);
          bottom: -80px;
          left: 25%;
          animation-delay: -17s;
        }
        
        @keyframes float-profile {
          0%, 100% {
            transform: translate(0, 0) scale(1) rotate(0deg);
          }
          33% {
            transform: translate(60px, -70px) scale(1.08) rotate(120deg);
          }
          66% {
            transform: translate(-50px, 70px) scale(0.92) rotate(240deg);
          }
        }
        
        .profile-wrapper .card {
          animation: fadeInUp 0.5s ease-out;
        }
        
        .profile-wrapper input:focus,
        .profile-wrapper select:focus {
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}

export default Profile

