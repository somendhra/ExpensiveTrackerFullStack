import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Eye, EyeOff, CreditCard, Globe, Briefcase } from 'lucide-react'
import toast from 'react-hot-toast'
import { COUNTRIES } from '../utils/currency'
import OccupationSelector from '../components/OccupationSelector'

function Register() {
  const [step, setStep] = useState(1) // Step 1: Personal Info, Step 2: Occupation
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    country: 'India',
    occupationId: null
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleNext = (e) => {
    e.preventDefault()
    
    // Validate step 1
    if (!formData.username || !formData.email || !formData.password) {
      toast.error('Please fill in all required fields')
      return
    }
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters long')
      return
    }
    
    setStep(2)
  }

  const handleSkip = async () => {
    // Register without occupation
    await submitRegistration(null)
  }

  const handleOccupationSelect = (occupationId) => {
    setFormData({
      ...formData,
      occupationId
    })
  }

  const submitRegistration = async (occId = formData.occupationId) => {
    setLoading(true)

    try {
      const { confirmPassword, ...registerData } = formData
      const dataToSubmit = occId ? { ...registerData, occupationId: occId } : registerData
      
      console.log('Registration data:', dataToSubmit)
      const result = await register(dataToSubmit)
      
      if (result.success) {
        toast.success('Registration successful!')
        navigate('/dashboard')
      } else {
        console.error('Registration failed:', result.error)
        toast.error(typeof result.error === 'string' ? result.error : 'Registration failed')
      }
    } catch (error) {
      console.error('Registration exception:', error)
      toast.error('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    await submitRegistration()
  }

  return (
    <div className="register-page-wrapper">
      {/* Animated Background */}
      <div className="register-background">
        <div className="register-gradient-orb register-orb-1"></div>
        <div className="register-gradient-orb register-orb-2"></div>
        <div className="register-gradient-orb register-orb-3"></div>
      </div>

      {/* Content Container */}
      <div className="register-content-container">
        <div className="register-card">
          {/* Animated Icon */}
          <div className="register-icon-wrapper">
            <div className="register-icon-ring register-ring-1"></div>
            <div className="register-icon-ring register-ring-2"></div>
            <div className="register-icon-bg">
              <CreditCard className="register-icon" />
            </div>
          </div>

          {/* Header */}
          <div className="register-header">
            <h2 className="register-title">
              {step === 1 ? 'Join Us Today' : 'Choose Your Occupation'}
            </h2>
            <p className="register-subtitle">
              {step === 1 
                ? 'Start managing your expenses smartly' 
                : 'We\'ll create relevant expense categories for you'}
            </p>
            {step === 2 && (
              <div className="mt-4">
                <div className="flex items-center justify-center space-x-2">
                  <div className="h-2 w-2 rounded-full bg-blue-300"></div>
                  <div className="h-2 w-2 rounded-full bg-blue-600"></div>
                </div>
              </div>
            )}
          </div>

          {/* Step 1: Personal Information Form */}
          {step === 1 && (
            <form className="register-form" onSubmit={handleNext}>
            <div className="register-form-grid">
              <div className="register-form-group">
                <label htmlFor="firstName" className="register-label">
                  First Name
                </label>
                <div className="register-input-wrapper">
                  <input
                    id="firstName"
                    name="firstName"
                    type="text"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="register-input"
                    placeholder="First name"
                  />
                </div>
              </div>

              <div className="register-form-group">
                <label htmlFor="lastName" className="register-label">
                  Last Name
                </label>
                <div className="register-input-wrapper">
                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="register-input"
                    placeholder="Last name"
                  />
                </div>
              </div>
            </div>

            <div className="register-form-group">
              <label htmlFor="username" className="register-label">
                Username *
              </label>
              <div className="register-input-wrapper">
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={formData.username}
                  onChange={handleChange}
                  className="register-input"
                  placeholder="Choose a username"
                />
              </div>
            </div>

            <div className="register-form-group">
              <label htmlFor="email" className="register-label">
                Email Address *
              </label>
              <div className="register-input-wrapper">
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="register-input"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div className="register-form-group">
              <label htmlFor="country" className="register-label">
                <div className="register-label-with-icon">
                  <Globe className="register-label-icon" />
                  Country * (for currency display)
                </div>
              </label>
              <div className="register-input-wrapper">
                <select
                  id="country"
                  name="country"
                  required
                  value={formData.country}
                  onChange={handleChange}
                  className="register-input register-select"
                >
                  {COUNTRIES.map(country => (
                    <option key={country} value={country}>{country}</option>
                  ))}
                </select>
              </div>
              <p className="register-hint">
                Your country determines the currency symbol displayed in the app
              </p>
            </div>

            <div className="register-form-group">
              <label htmlFor="password" className="register-label">
                Password *
              </label>
              <div className="register-input-wrapper">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="register-input register-input-with-icon"
                  placeholder="Create a password"
                />
                <button
                  type="button"
                  className="register-toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="register-form-group">
              <label htmlFor="confirmPassword" className="register-label">
                Confirm Password *
              </label>
              <div className="register-input-wrapper">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="register-input register-input-with-icon"
                  placeholder="Confirm your password"
                />
                <button
                  type="button"
                  className="register-toggle-password"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="register-submit-btn"
            >
              <span className="register-submit-text">
                Next: Choose Occupation
              </span>
              <span className="register-submit-arrow">→</span>
            </button>
          </form>
          )}

          {/* Step 2: Occupation Selection */}
          {step === 2 && (
            <div className="register-form">
              <OccupationSelector 
                onSelect={handleOccupationSelect}
                selectedOccupationId={formData.occupationId}
              />
              
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 px-6 py-3 border-2 border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={handleSkip}
                  disabled={loading}
                  className="flex-1 px-6 py-3 border-2 border-gray-300 rounded-lg font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Skip for now
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading || !formData.occupationId}
                  className="flex-1 register-submit-btn"
                >
                  <span className="register-submit-text">
                    {loading ? 'Creating...' : 'Create Account'}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* Login Link */}
          {step === 1 && (
            <div className="register-login">
              <p className="register-login-text">
                Already have an account?{' '}
                <Link to="/login" className="register-login-link">
                  Sign in here
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .register-page-wrapper {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1.5rem 1rem;
          position: relative;
          overflow: hidden;
          background-color: #FCE7F3;
        }

        .register-background {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: #FCE7F3;
          z-index: -1;
        }

        .register-gradient-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.6;
          animation: float 20s ease-in-out infinite;
        }

        .register-orb-1 {
          width: 500px;
          height: 500px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          top: -10%;
          right: -10%;
          animation-delay: 0s;
        }

        .register-orb-2 {
          width: 400px;
          height: 400px;
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
          bottom: -10%;
          left: -10%;
          animation-delay: 5s;
        }

        .register-orb-3 {
          width: 300px;
          height: 300px;
          background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          animation-delay: 10s;
        }

        @keyframes float {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -30px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }

        .register-content-container {
          width: 100%;
          max-width: 520px;
          z-index: 1;
        }

        .register-card {
          background: rgba(255, 255, 255, 0.98);
          backdrop-filter: blur(20px);
          border-radius: 20px;
          padding: 1.5rem 1.5rem;
          box-shadow: 
            0 10px 40px rgba(0, 0, 0, 0.15),
            0 0 80px rgba(255, 255, 255, 0.1) inset;
          border: 1px solid rgba(255, 255, 255, 0.3);
          animation: slideUp 0.5s ease-out;
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .register-icon-wrapper {
          position: relative;
          width: 70px;
          height: 70px;
          margin: 0 auto 1rem;
        }

        .register-icon-ring {
          position: absolute;
          border-radius: 50%;
          border: 2px solid;
          animation: pulse 3s ease-in-out infinite;
        }

        .register-ring-1 {
          width: 100%;
          height: 100%;
          border-color: rgba(240, 147, 251, 0.3);
          animation-delay: 0s;
        }

        .register-ring-2 {
          width: 120%;
          height: 120%;
          top: -10%;
          left: -10%;
          border-color: rgba(240, 147, 251, 0.2);
          animation-delay: 1.5s;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.5; }
        }

        .register-icon-bg {
          position: absolute;
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 10px 30px rgba(240, 147, 251, 0.4);
          animation: iconFloat 3s ease-in-out infinite;
        }

        @keyframes iconFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        .register-icon {
          width: 44px;
          height: 44px;
          color: white;
        }

        .register-header {
          text-align: center;
          margin-bottom: 1.25rem;
        }

        .register-title {
          font-size: 1.75rem;
          font-weight: 800;
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 0.25rem;
          letter-spacing: -0.5px;
        }

        .register-subtitle {
          color: #6b7280;
          font-size: 0.9rem;
          font-weight: 500;
        }

        .register-form {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .register-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.75rem;
        }

        .register-form-group {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }

        .register-label {
          font-weight: 600;
          color: #374151;
          font-size: 0.875rem;
          letter-spacing: 0.3px;
        }

        .register-label-with-icon {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .register-label-icon {
          width: 1rem;
          height: 1rem;
        }

        .register-input-wrapper {
          position: relative;
        }

        .register-input {
          width: 100%;
          padding: 0.85rem 1rem;
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          font-size: 0.95rem;
          transition: all 0.3s ease;
          background: white;
          color: #1f2937;
        }

        .register-input:focus {
          outline: none;
          border-color: #f093fb;
          box-shadow: 0 0 0 4px rgba(240, 147, 251, 0.1);
          transform: translateY(-2px);
        }

        .register-select {
          cursor: pointer;
        }

        .register-input-with-icon {
          padding-right: 3rem;
        }

        .register-toggle-password {
          position: absolute;
          right: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: #9ca3af;
          transition: all 0.3s ease;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.5rem;
        }

        .register-toggle-password:hover {
          color: #f093fb;
          transform: translateY(-50%) scale(1.1);
        }

        .register-hint {
          font-size: 0.75rem;
          color: #9ca3af;
          margin-top: -0.25rem;
        }

        .register-submit-btn {
          width: 100%;
          padding: 1rem;
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          color: white;
          border: none;
          border-radius: 12px;
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          box-shadow: 0 10px 20px rgba(240, 147, 251, 0.3);
          position: relative;
          overflow: hidden;
          margin-top: 0.5rem;
        }

        .register-submit-btn::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
          transition: left 0.5s ease;
        }

        .register-submit-btn:hover::before {
          left: 100%;
        }

        .register-submit-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 15px 30px rgba(240, 147, 251, 0.4);
        }

        .register-submit-btn:active {
          transform: translateY(0);
        }

        .register-submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .register-submit-text {
          position: relative;
          z-index: 1;
        }

        .register-submit-arrow {
          font-size: 1.5rem;
          transition: transform 0.3s ease;
        }

        .register-submit-btn:hover .register-submit-arrow {
          transform: translateX(5px);
        }

        .register-login {
          text-align: center;
          margin-top: 1.5rem;
          padding-top: 1.5rem;
          border-top: 1px solid #e5e7eb;
        }

        .register-login-text {
          color: #6b7280;
          font-size: 0.9rem;
        }

        .register-login-link {
          color: #f093fb;
          font-weight: 700;
          text-decoration: none;
          transition: all 0.3s ease;
          position: relative;
        }

        .register-login-link:hover {
          color: #f5576c;
        }

        .register-login-link::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          width: 0;
          height: 2px;
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          transition: width 0.3s ease;
        }

        .register-login-link:hover::after {
          width: 100%;
        }

        @media (max-width: 640px) {
          .register-card {
            padding: 2rem 1.5rem;
          }
          
          .register-title {
            font-size: 1.625rem;
          }
          
          .register-icon-wrapper {
            width: 75px;
            height: 75px;
          }
          
          .register-icon {
            width: 38px;
            height: 38px;
          }

          .register-form-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  )
}

export default Register



