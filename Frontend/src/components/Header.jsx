import { useAuth } from '../contexts/AuthContext'
import { LogOut, User, Shield, Sparkles } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

function Header() {
  const { user, logout } = useAuth()
  const [showDropdown, setShowDropdown] = useState(false)
  const navigate = useNavigate()
  const dropdownRef = useRef(null)
  
  const isAdmin = user?.role === 'ROLE_ADMIN'

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false)
      }
    }

    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showDropdown])

  const handleLogout = () => {
    setShowDropdown(false)
    logout()
    // Navigate after a small delay to ensure logout completes
    setTimeout(() => {
      navigate('/', { replace: true })
    }, 100)
  }

  const toggleDropdown = () => {
    console.log('Dropdown clicked, current state:', showDropdown)
    setShowDropdown(!showDropdown)
  }

  return (
    <header className="bg-gradient-to-r from-sky-50 via-purple-50 to-pink-50 backdrop-blur-xl shadow-md border-b border-purple-100/50 relative overflow-visible z-50">
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer pointer-events-none"></div>
      <div className="flex items-center justify-between h-16 px-6 relative z-10">
        <div className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
          <h2 className="text-lg font-semibold text-gray-700">
            Welcome back, <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent font-bold">{user?.firstName || user?.username}</span>!
          </h2>
          {isAdmin && (
            <span className="flex items-center px-3 py-1 bg-gradient-to-r from-purple-300 to-pink-300 text-purple-800 text-xs font-semibold rounded-full shadow-sm">
              <Shield size={12} className="mr-1" />
              Admin
            </span>
          )}
        </div>
        
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={toggleDropdown}
            className="flex items-center gap-2 p-2 rounded-full hover:bg-purple-100/50 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-purple-300 focus:ring-offset-2 cursor-pointer"
            type="button"
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-transform duration-300 hover:scale-110 ${
              isAdmin 
                ? 'bg-gradient-to-r from-purple-300 to-pink-300' 
                : 'bg-gradient-to-r from-sky-300 to-purple-300'
            }`}>
              <User size={18} className="text-white" />
            </div>
            <span className="hidden md:block font-semibold text-gray-600">{user?.username}</span>
          </button>
          
          {showDropdown && (
            <div className="absolute right-0 mt-2 w-56 bg-white/95 backdrop-blur-xl rounded-xl shadow-lg border border-purple-100 overflow-hidden z-[9999] animate-fadeIn">
              <div className="p-4 border-b border-purple-50">
                <div className="font-semibold text-gray-700 mb-1">
                  {user?.firstName} {user?.lastName}
                </div>
                <div className="text-sm text-gray-500">
                  {user?.email}
                </div>
                {isAdmin && (
                  <div className="flex items-center text-purple-500 text-xs font-semibold mt-2">
                    <Shield size={10} className="mr-1" />
                    Administrator
                  </div>
                )}
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center w-full px-4 py-3 text-sm text-red-500 font-semibold hover:bg-red-50 transition-all duration-300"
              >
                <LogOut size={16} className="mr-2" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header



