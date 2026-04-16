import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Eye, EyeOff, CreditCard, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { GoogleLogin } from '@react-oauth/google'

function Login() {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isBlocked, setIsBlocked] = useState(false)
  const [countdown, setCountdown] = useState(10)
  const errorTimeoutRef = useRef(null)
  const countdownIntervalRef = useRef(null)
  
  const { login } = useAuth()
  const navigate = useNavigate()

  // Check for blocked state on mount
  useEffect(() => {
    const blockedData = sessionStorage.getItem('userBlocked')
    if (blockedData) {
      try {
        const { message, timestamp } = JSON.parse(blockedData)
        const elapsed = Math.floor((Date.now() - timestamp) / 1000)
        if (elapsed < 10) {
          setIsBlocked(true)
          setErrorMessage(message)
          setCountdown(10 - elapsed)
          startBlockedTimer(10 - elapsed)
        } else {
          sessionStorage.removeItem('userBlocked')
        }
      } catch (e) {
        sessionStorage.removeItem('userBlocked')
      }
    }
  }, [])

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (errorTimeoutRef.current) {
        clearTimeout(errorTimeoutRef.current)
      }
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current)
      }
    }
  }, [])

  const startBlockedTimer = (duration) => {
    let timeLeft = duration
    
    // Countdown interval
    countdownIntervalRef.current = setInterval(() => {
      timeLeft -= 1
      setCountdown(timeLeft)
      if (timeLeft <= 0) {
        clearInterval(countdownIntervalRef.current)
      }
    }, 1000)
    
    // Clear message after duration
    errorTimeoutRef.current = setTimeout(() => {
      setErrorMessage('')
      setIsBlocked(false)
      setCountdown(10)
      sessionStorage.removeItem('userBlocked')
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current)
      }
    }, duration * 1000)
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    // Prevent submission if blocked message is showing
    if (isBlocked) {
      return false
    }
    
    // Clear any existing timeout
    if (errorTimeoutRef.current) {
      clearTimeout(errorTimeoutRef.current)
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current)
    }
    
    setLoading(true)
    setErrorMessage('')
    setIsBlocked(false)
    setCountdown(10)

    // Save username for forgot password feature
    localStorage.setItem('lastUsername', formData.username)

    try {
      const result = await login(formData)
      if (result.success) {
        toast.success('Login successful!')
        navigate('/dashboard')
      } else {
        console.error('Login failed:', result.error)
        const errorMsg = typeof result.error === 'string' ? result.error : 'Login failed'
        setErrorMessage(errorMsg)
        // Show toast for non-blocked errors
        if (!errorMsg.toLowerCase().includes('block')) {
          toast.error(errorMsg)
          setLoading(false)
        } else {
          // For blocked account, keep the message visible for 10 seconds
          setIsBlocked(true)
          setCountdown(10)
          setLoading(false)
          
          // Store in sessionStorage to survive page refresh
          sessionStorage.setItem('userBlocked', JSON.stringify({
            message: errorMsg,
            timestamp: Date.now()
          }))
          
          startBlockedTimer(10)
        }
      }
    } catch (error) {
      const errorMsg = 'An unexpected error occurred'
      setErrorMessage(errorMsg)
      toast.error(errorMsg)
      setLoading(false)
    }
    
    return false
  }

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true)
    setErrorMessage('')
    
    try {
      // Send the Google token to your backend for verification
      const result = await login({ 
        googleToken: credentialResponse.credential 
      })
      
      if (result.success) {
        toast.success('Login with Google successful!')
        navigate('/dashboard')
      } else {
        const errorMsg = typeof result.error === 'string' ? result.error : 'Google login failed'
        setErrorMessage(errorMsg)
        toast.error(errorMsg)
      }
    } catch (error) {
      const errorMsg = 'Google login failed. Please try again.'
      setErrorMessage(errorMsg)
      toast.error(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleError = () => {
    toast.error('Google login failed')
  }

  // If blocked, show only the blocked message (no login form)
  if (isBlocked && errorMessage) {
    return (
      <div className="min-h-screen flex items-center justify-center p-3 sm:p-4" style={{ backgroundColor: '#FFF1F2' }}>
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl max-w-xl w-full p-4 sm:p-6 md:p-10 animate-fadeIn">
          <div className="flex items-center justify-center mb-4 sm:mb-6 md:mb-8">
            <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-28 md:h-28 rounded-full flex items-center justify-center animate-pulse" style={{ backgroundColor: '#FEE2E2' }}>
              <AlertCircle className="h-12 w-12 sm:h-14 sm:w-14 md:h-20 md:w-20" style={{ color: '#DC2626' }} />
            </div>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-4 sm:mb-6 md:mb-8 leading-tight px-2" style={{ color: '#7F1D1D' }}>
            🚫 Account Blocked
          </h1>
          <div className="rounded-lg sm:rounded-xl p-4 sm:p-6 md:p-8 mb-4 sm:mb-6 md:mb-8 shadow-inner" style={{ backgroundColor: '#FEF2F2', border: '3px solid #FCA5A5' }}>
            <p className="text-center font-bold mb-3 sm:mb-4 md:mb-5 text-base sm:text-lg md:text-xl lg:text-2xl leading-relaxed px-2" style={{ color: '#7F1D1D' }}>
              {errorMessage}
            </p>
            <p className="text-center text-sm sm:text-base md:text-lg lg:text-xl font-semibold px-2" style={{ color: '#991B1B' }}>
              Please contact your administrator for assistance.
            </p>
          </div>
          <div className="rounded-lg sm:rounded-xl text-center shadow-lg p-4 sm:p-6 md:p-8" style={{ backgroundColor: '#F9FAFB', border: '3px solid #E5E7EB' }}>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold mb-3 sm:mb-4 md:mb-6 px-2" style={{ color: '#374151' }}>
              Returning to login in:
            </p>
            <div className="bg-white rounded-full w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 mx-auto flex items-center justify-center shadow-2xl" style={{ border: '6px solid #DC2626' }}>
              <span className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold" style={{ color: '#DC2626' }}>
                {countdown}
              </span>
            </div>
            <p className="text-sm sm:text-base md:text-lg lg:text-xl font-bold mt-3 sm:mt-4 md:mt-6" style={{ color: '#6B7280' }}>
              seconds
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="login-page-wrapper">
      {/* Animated Background */}
      <div className="login-background">
        <div className="login-gradient-orb login-orb-1"></div>
        <div className="login-gradient-orb login-orb-2"></div>
        <div className="login-gradient-orb login-orb-3"></div>
      </div>

      {/* Content Container */}
      <div className="login-content-container">
        <div className="login-card">
          {/* Animated Icon */}
          <div className="login-icon-wrapper">
            <div className="login-icon-ring login-ring-1"></div>
            <div className="login-icon-ring login-ring-2"></div>
            <div className="login-icon-bg">
              <CreditCard className="login-icon" />
            </div>
          </div>

          {/* Header */}
          <div className="login-header">
            <h2 className="login-title">
              Welcome Back
            </h2>
            <p className="login-subtitle">
              Sign in to manage your expenses
            </p>
          </div>

          {/* Error Message */}
          {errorMessage && !isBlocked && (
            <div className="login-error-alert">
              <div className="login-error-icon">
                <AlertCircle className="h-6 w-6" />
              </div>
              <div className="login-error-content">
                <h3 className="login-error-title">Login Failed</h3>
                <p className="login-error-message">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Form */}
          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-form-group">
              <label htmlFor="username" className="login-label">
                Username
              </label>
              <div className="login-input-wrapper">
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={formData.username}
                  onChange={handleChange}
                  className="login-input"
                  placeholder="Enter your username"
                />
              </div>
            </div>

            <div className="login-form-group">
              <label htmlFor="password" className="login-label">
                Password
              </label>
              <div className="login-input-wrapper">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="login-input login-input-with-icon"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="login-toggle-password"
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

            <div className="login-forgot-password">
              <Link to="/forgot-password" className="login-forgot-link">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading || isBlocked}
              className="login-submit-btn"
            >
              <span className="login-submit-text">
                {loading ? 'Signing in...' : 'Sign in'}
              </span>
              <span className="login-submit-arrow">→</span>
            </button>

            {/* Divider */}
            <div className="login-divider">
              <div className="login-divider-line"></div>
              <span className="login-divider-text">Or continue with</span>
              <div className="login-divider-line"></div>
            </div>

            {/* Google Login */}
            <div className="login-google-wrapper">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                theme="outline"
                size="large"
                text="signin_with"
                shape="rectangular"
              />
            </div>
          </form>

          {/* Register Link */}
          <div className="login-register">
            <p className="login-register-text">
              Don't have an account?{' '}
              <Link to="/register" className="login-register-link">
                Create one now
              </Link>
            </p>
          </div>
        </div>
      </div>

      <style>{`
        .login-page-wrapper {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1.5rem 1rem;
          position: relative;
          overflow: hidden;
          background-color: #E0F2FE;
        }

        .login-background {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: #E0F2FE;
          z-index: -1;
        }

        .login-gradient-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.6;
          animation: float 20s ease-in-out infinite;
        }

        .login-orb-1 {
          width: 500px;
          height: 500px;
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          top: -10%;
          left: -10%;
          animation-delay: 0s;
        }

        .login-orb-2 {
          width: 400px;
          height: 400px;
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
          bottom: -10%;
          right: -10%;
          animation-delay: 5s;
        }

        .login-orb-3 {
          width: 300px;
          height: 300px;
          background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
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

        .login-content-container {
          width: 100%;
          max-width: 480px;
          z-index: 1;
        }

        .login-card {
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

        .login-icon-wrapper {
          position: relative;
          width: 70px;
          height: 70px;
          margin: 0 auto 1rem;
        }

        .login-icon-ring {
          position: absolute;
          border-radius: 50%;
          border: 2px solid;
          animation: pulse 3s ease-in-out infinite;
        }

        .login-ring-1 {
          width: 100%;
          height: 100%;
          border-color: rgba(102, 126, 234, 0.3);
          animation-delay: 0s;
        }

        .login-ring-2 {
          width: 120%;
          height: 120%;
          top: -10%;
          left: -10%;
          border-color: rgba(102, 126, 234, 0.2);
          animation-delay: 1.5s;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.5; }
        }

        .login-icon-bg {
          position: absolute;
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
          animation: iconFloat 3s ease-in-out infinite;
        }

        @keyframes iconFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        .login-icon {
          width: 48px;
          height: 48px;
          color: white;
        }

        .login-header {
          text-align: center;
          margin-bottom: 1.25rem;
        }

        .login-title {
          font-size: 1.75rem;
          font-weight: 800;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 0.25rem;
          letter-spacing: -0.5px;
        }

        .login-subtitle {
          color: #6b7280;
          font-size: 0.9rem;
          font-weight: 500;
        }

        .login-error-alert {
          display: flex;
          gap: 1rem;
          padding: 0.75rem;
          background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
          border: 2px solid #f87171;
          border-radius: 12px;
          margin-bottom: 1rem;
          animation: shake 0.5s ease-in-out;
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }

        .login-error-icon {
          flex-shrink: 0;
          color: #dc2626;
        }

        .login-error-content {
          flex: 1;
        }

        .login-error-title {
          font-weight: 700;
          color: #991b1b;
          margin-bottom: 0.25rem;
        }

        .login-error-message {
          color: #b91c1c;
          font-size: 0.9rem;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .login-form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .login-label {
          font-weight: 600;
          color: #374151;
          font-size: 0.9rem;
          letter-spacing: 0.3px;
        }

        .login-input-wrapper {
          position: relative;
        }

        .login-input {
          width: 100%;
          padding: 0.9rem 1rem;
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          font-size: 1rem;
          transition: all 0.3s ease;
          background: white;
          color: #1f2937;
        }

        .login-input:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
          transform: translateY(-2px);
        }

        .login-input-with-icon {
          padding-right: 3rem;
        }

        .login-toggle-password {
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

        .login-toggle-password:hover {
          color: #667eea;
          transform: translateY(-50%) scale(1.1);
        }

        .login-forgot-password {
          text-align: right;
          margin-top: -0.5rem;
        }

        .login-forgot-link {
          color: #667eea;
          font-weight: 600;
          font-size: 0.875rem;
          text-decoration: none;
          transition: all 0.3s ease;
          position: relative;
        }

        .login-forgot-link:hover {
          color: #764ba2;
        }

        .login-forgot-link::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          width: 0;
          height: 2px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          transition: width 0.3s ease;
        }

        .login-forgot-link:hover::after {
          width: 100%;
        }

        .login-submit-btn {
          width: 100%;
          padding: 1rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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
          box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
          position: relative;
          overflow: hidden;
        }

        .login-submit-btn::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
          transition: left 0.5s ease;
        }

        .login-submit-btn:hover::before {
          left: 100%;
        }

        .login-submit-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 15px 30px rgba(102, 126, 234, 0.4);
        }

        .login-submit-btn:active {
          transform: translateY(0);
        }

        .login-submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .login-submit-text {
          position: relative;
          z-index: 1;
        }

        .login-submit-arrow {
          font-size: 1.5rem;
          transition: transform 0.3s ease;
        }

        .login-submit-btn:hover .login-submit-arrow {
          transform: translateX(5px);
        }

        .login-divider {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin: 1.5rem 0;
        }

        .login-divider-line {
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, transparent, #d1d5db, transparent);
        }

        .login-divider-text {
          color: #9ca3af;
          font-size: 0.875rem;
          font-weight: 500;
          white-space: nowrap;
        }

        .login-google-wrapper {
          display: flex;
          justify-content: center;
        }

        .login-register {
          text-align: center;
          margin-top: 2rem;
          padding-top: 2rem;
          border-top: 1px solid #e5e7eb;
        }

        .login-register-text {
          color: #6b7280;
          font-size: 0.95rem;
        }

        .login-register-link {
          color: #667eea;
          font-weight: 700;
          text-decoration: none;
          transition: all 0.3s ease;
          position: relative;
        }

        .login-register-link:hover {
          color: #764ba2;
        }

        .login-register-link::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          width: 0;
          height: 2px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          transition: width 0.3s ease;
        }

        .login-register-link:hover::after {
          width: 100%;
        }

        @media (max-width: 640px) {
          .login-card {
            padding: 2rem 1.5rem;
          }
          
          .login-title {
            font-size: 1.75rem;
          }
          
          .login-icon-wrapper {
            width: 80px;
            height: 80px;
          }
          
          .login-icon {
            width: 40px;
            height: 40px;
          }
        }
      `}</style>
    </div>
  )
}

export default Login



