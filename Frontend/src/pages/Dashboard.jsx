import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { analyticsAPI } from '../services/api'
import { DollarSign, TrendingUp, TrendingDown, AlertTriangle, Shield, User as UserIcon, Crown } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'
import { formatCurrency as formatCurrencyUtil, getCurrencySymbol } from '../utils/currency'
import CountrySelectionModal from '../components/CountrySelectionModal'

const COLORS = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16']

function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showCountryModal, setShowCountryModal] = useState(false)
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    endDate: new Date()
  })
  
  const isOwner = user?.role === 'ROLE_OWNER'
  const isAdmin = user?.role === 'ROLE_ADMIN'
  const isUser = user?.role === 'ROLE_USER'
  const isGroupMember = user?.isGroupMember

  useEffect(() => {
    fetchDashboardData()
    // Show country selection modal if user doesn't have country set and is not a group member
    if (user && !user.country && !isGroupMember) {
      setShowCountryModal(true)
    }
  }, [dateRange, user, isGroupMember])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const params = {
        startDate: format(dateRange.startDate, 'yyyy-MM-dd'),
        endDate: format(dateRange.endDate, 'yyyy-MM-dd')
      }
      
      const response = await analyticsAPI.getDashboard(params)
      setDashboardData(response.data)
    } catch (error) {
      toast.error('Failed to load dashboard data')
      console.error('Dashboard error:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount) => {
    const userCountry = user?.country || 'India'
    return formatCurrencyUtil(amount, userCountry)
  }

  const formatCategoryData = (categorySpending) => {
    return categorySpending?.map((item, index) => ({
      name: item[0],
      value: parseFloat(item[1]),
      color: COLORS[index % COLORS.length]
    })) || []
  }

  const formatTrendData = (monthlyTrend) => {
    return monthlyTrend?.map(item => ({
      month: item[0],
      amount: parseFloat(item[1])
    })) || []
  }

  const handleCountrySelected = (country) => {
    // Update user context with new country
    window.location.reload() // Reload to refresh user data from backend
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="dashboard-wrapper">
      <div className="dashboard-background">
        <div className="dashboard-orb dashboard-orb-1"></div>
        <div className="dashboard-orb dashboard-orb-2"></div>
      </div>
      
      <div className="space-y-6 relative z-10">
      {/* Country Selection Modal */}
      <CountrySelectionModal 
        isOpen={showCountryModal}
        onClose={() => setShowCountryModal(false)}
        onCountrySelected={handleCountrySelected}
        userProfile={user}
      />

      {/* User Role Banner */}
      <div className={`rounded-xl p-4 sm:p-6 ${
        isOwner ? 'bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600' :
        isAdmin ? 'bg-gradient-to-r from-purple-600 to-purple-700' : 
        'bg-gradient-to-r from-blue-600 to-blue-700'
      } text-white shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-[1.02] border-2 border-white/20`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className={`p-2 sm:p-3 rounded-full flex-shrink-0 ${
              isOwner ? 'bg-amber-700' :
              isAdmin ? 'bg-purple-800' : 
              'bg-blue-800'
            } bg-opacity-50`}>
              {isOwner ? (
                <Crown className="w-6 h-6 sm:w-8 sm:h-8" />
              ) : isAdmin ? (
                <Shield className="w-6 h-6 sm:w-8 sm:h-8" />
              ) : (
                <UserIcon className="w-6 h-6 sm:w-8 sm:h-8" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-lg sm:text-2xl font-bold truncate">
                Welcome, {user?.firstName || user?.username}!
              </h2>
              <div className="flex flex-col sm:flex-row sm:items-center mt-1 gap-1 sm:gap-2">
                <span className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-semibold inline-block w-fit ${
                  isOwner ? 'bg-amber-700' :
                  isAdmin ? 'bg-purple-800' : 
                  'bg-blue-800'
                } bg-opacity-50`}>
                  {isOwner ? '👑 Owner' : isAdmin ? '🛡️ Administrator' : '👤 User'}
                </span>
                <span className={`text-xs sm:text-sm truncate ${isOwner ? 'text-amber-100' : isAdmin ? 'text-purple-100' : 'text-blue-100'}`}>
                  {user?.email}
                </span>
              </div>
            </div>
          </div>
          {(isOwner || isAdmin) && (
            <div className="text-left sm:text-right">
              <p className={`text-xs sm:text-sm ${isOwner ? 'text-amber-100' : 'text-purple-100'}`}>Account Type</p>
              <p className="text-base sm:text-xl font-bold">
                {isOwner ? 'System Owner Access' : 'Admin Dashboard Access'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Admin Role Request Message for Regular Users (not group members) */}
      {isUser && !user?.isGroupMember && (
        <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border-l-4 border-amber-500 p-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 animate-pulse-slow">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <Shield className="w-6 h-6 text-amber-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-amber-900 mb-1">
                Want Admin Access?
              </h3>
              <p className="text-sm text-amber-800">
                If you would like to request administrator privileges,{' '}
                <a 
                  href={`mailto:experiencetracker52@gmail.com?subject=Admin Access Request&body=Hello,%0D%0A%0D%0AI would like to request administrator privileges for my account.%0D%0A%0D%0AUser Details:%0D%0AName: ${user?.name || 'N/A'}%0D%0AEmail: ${user?.email || 'N/A'}%0D%0A%0D%0AThank you.`}
                  className="font-semibold text-amber-900 hover:text-amber-700 underline"
                >
                  click here to contact the system owner
                </a>
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">Financial Overview</h1>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="date"
            value={format(dateRange.startDate, 'yyyy-MM-dd')}
            onChange={(e) => setDateRange({ ...dateRange, startDate: new Date(e.target.value) })}
            className="input-field text-sm"
          />
          <input
            type="date"
            value={format(dateRange.endDate, 'yyyy-MM-dd')}
            onChange={(e) => setDateRange({ ...dateRange, endDate: new Date(e.target.value) })}
            className="input-field text-sm"
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card bg-gradient-to-br from-green-50 to-emerald-100 border-l-4 border-green-500 hover:shadow-2xl transition-all duration-300 hover:scale-105 hover:-translate-y-1">
          <div className="flex items-center">
            <div className="p-3 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl shadow-lg hover:rotate-12 transition-transform duration-300">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-semibold text-green-700">Total Income</p>
              <p className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                {formatCurrency(dashboardData?.totalIncome)}
              </p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-red-50 to-pink-100 border-l-4 border-red-500 hover:shadow-2xl transition-all duration-300 hover:scale-105 hover:-translate-y-1">
          <div className="flex items-center">
            <div className="p-3 bg-gradient-to-br from-red-400 to-pink-500 rounded-xl shadow-lg hover:rotate-12 transition-transform duration-300">
              <TrendingDown className="w-6 h-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-semibold text-red-700">Total Expenses</p>
              <p className="text-2xl font-bold bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">
                {formatCurrency(dashboardData?.totalExpenses)}
              </p>
            </div>
          </div>
        </div>

        <div className={`card bg-gradient-to-br ${(dashboardData?.netAmount || 0) >= 0 ? 'from-blue-50 to-sky-100 border-l-4 border-blue-500' : 'from-orange-50 to-amber-100 border-l-4 border-orange-500'} hover:shadow-2xl transition-all duration-300 hover:scale-105 hover:-translate-y-1`}>
          <div className="flex items-center">
            <div className={`p-3 rounded-xl shadow-lg hover:rotate-12 transition-transform duration-300 ${(dashboardData?.netAmount || 0) >= 0 ? 'bg-gradient-to-br from-blue-400 to-sky-500' : 'bg-gradient-to-br from-orange-400 to-amber-500'}`}>
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div className="ml-4">
              <p className={`text-sm font-semibold ${(dashboardData?.netAmount || 0) >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>Net Amount</p>
              <p className={`text-2xl font-bold bg-gradient-to-r ${(dashboardData?.netAmount || 0) >= 0 ? 'from-blue-600 to-sky-600' : 'from-orange-600 to-amber-600'} bg-clip-text text-transparent`}>
                {formatCurrency(dashboardData?.netAmount)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Spending Pie Chart */}
        <div className="card bg-white/90 backdrop-blur-lg border-2 border-white/60 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]">
          <h3 className="text-lg font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 bg-clip-text text-transparent mb-4">Expenses by Category</h3>
          {dashboardData?.categorySpending?.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={formatCategoryData(dashboardData.categorySpending)}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {formatCategoryData(dashboardData.categorySpending).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No expense data available for the selected period
            </div>
          )}
        </div>

        {/* Monthly Trend Line Chart */}
        <div className="card bg-white/90 backdrop-blur-lg border-2 border-white/60 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]">
          <h3 className="text-lg font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">Monthly Spending Trend</h3>
          {dashboardData?.monthlyTrend?.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={formatTrendData(dashboardData.monthlyTrend)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Line type="monotone" dataKey="amount" stroke="#3B82F6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No trend data available for the selected period
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card bg-gradient-to-br from-indigo-50 to-purple-100 border-2 border-indigo-200 shadow-xl">
        <h3 className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button onClick={() => navigate('/app/transactions')} className="btn-primary bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
            Add New Transaction
          </button>
          <button onClick={() => navigate('/app/transactions')} className="btn-secondary bg-gradient-to-r from-purple-100 to-indigo-100 text-purple-700 hover:from-purple-200 hover:to-indigo-200 border-2 border-purple-300 shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-300">
            View All Transactions
          </button>
          <button onClick={() => navigate('/app/budgets')} className="btn-secondary bg-gradient-to-r from-pink-100 to-rose-100 text-pink-700 hover:from-pink-200 hover:to-rose-200 border-2 border-pink-300 shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-300">
            Set Budget
          </button>
        </div>
      </div>
      </div>
      
      <style>{`
        .dashboard-wrapper {
          position: relative;
          min-height: 100vh;
        }
        
        .dashboard-background {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #E0F2FE 0%, #E0E7FF 50%, #FCE7F3 100%);
          z-index: -1;
        }
        
        .dashboard-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(70px);
          opacity: 0.35;
          animation: float-dash 24s ease-in-out infinite;
        }
        
        .dashboard-orb-1 {
          width: 450px;
          height: 450px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          top: -120px;
          right: -120px;
        }
        
        .dashboard-orb-2 {
          width: 400px;
          height: 400px;
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          bottom: -110px;
          left: -110px;
          animation-delay: 12s;
        }
        
        @keyframes float-dash {
          0%, 100% { 
            transform: translate(0, 0) scale(1) rotate(0deg);
          }
          33% { 
            transform: translate(40px, -40px) scale(1.15) rotate(5deg);
          }
          66% { 
            transform: translate(-35px, 35px) scale(0.95) rotate(-5deg);
          }
        }
        
        @keyframes pulse-slow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.85; }
        }
        
        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}

export default Dashboard



