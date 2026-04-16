import { useState, useEffect } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { adminAPI, categoryAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { Users, DollarSign, Tag, UsersIcon, UserCog, Search, Edit2, Trash2, Shield, Ban, UserCheck, UserX, Mail, Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import UserGroups from '../components/UserGroups'

function AdminDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  
  // Only ROLE_ADMIN and ROLE_OWNER can access
  if (user?.role !== 'ROLE_ADMIN' && user?.role !== 'ROLE_OWNER') {
    return <Navigate to="/dashboard" replace />
  }
  
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalTransactions: 0,
    totalCategories: 0
  })
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('groups')
  
  // User management states
  const [users, setUsers] = useState([])
  const [filteredUsers, setFilteredUsers] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedUser, setSelectedUser] = useState(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editForm, setEditForm] = useState({ username: '', email: '', role: '' })
  const [loadingUserDetails, setLoadingUserDetails] = useState(false)
  
  // Category management states
  const [categories, setCategories] = useState([])
  const [showCategoryModal, setShowCategoryModal] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '', color: '#3B82F6' })

  useEffect(() => {
    fetchDashboardData()
    if (activeTab === 'users') {
      fetchUsers()
    }
  }, [activeTab])
  
  useEffect(() => {
    if (searchTerm === '') {
      setFilteredUsers(users)
    } else {
      const filtered = users.filter(user => 
        user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role?.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredUsers(filtered)
    }
  }, [searchTerm, users])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const statsRes = await adminAPI.getSystemStats()
      setStats(statsRes.data)
    } catch (error) {
      console.error('Error fetching admin data:', error)
      toast.error('Failed to load admin dashboard')
    } finally {
      setLoading(false)
    }
  }
  
  const fetchUsers = async () => {
    try {
      setLoading(true)
      const response = await adminAPI.getAllUsers()
      setUsers(response.data)
      setFilteredUsers(response.data)
    } catch (error) {
      console.error('Error fetching users:', error)
      toast.error('Failed to load users')
    } finally {
      setLoading(false)
    }
  }
  
  const handleBlockUser = async (userId) => {
    if (!confirm('Are you sure you want to block this user?')) return
    
    try {
      await adminAPI.blockUser(userId)
      toast.success('User blocked successfully')
      fetchUsers()
    } catch (error) {
      console.error('Error blocking user:', error)
      toast.error(error.response?.data?.message || 'Failed to block user')
    }
  }
  
  const handleUnblockUser = async (userId) => {
    try {
      await adminAPI.unblockUser(userId)
      toast.success('User unblocked successfully')
      fetchUsers()
    } catch (error) {
      console.error('Error unblocking user:', error)
      toast.error(error.response?.data?.message || 'Failed to unblock user')
    }
  }
  
  const handleDeleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return
    
    try {
      await adminAPI.deleteUser(userId)
      toast.success('User deleted successfully')
      fetchUsers()
      fetchDashboardData() // Refresh stats
    } catch (error) {
      console.error('Error deleting user:', error)
      toast.error(error.response?.data?.message || 'Failed to delete user')
    }
  }
  
  const handleEditUser = async (user) => {
    setSelectedUser(user)
    setEditForm({
      username: user.username,
      email: user.email,
      role: user.role
    })
    setIsEditModalOpen(true)
    
    // Fetch detailed user information
    try {
      setLoadingUserDetails(true)
      const response = await adminAPI.getUserById(user.id)
      setSelectedUser(response.data)
    } catch (error) {
      console.error('Error fetching user details:', error)
      toast.error('Failed to load user details')
    } finally {
      setLoadingUserDetails(false)
    }
  }
  
  const handleUpdateUser = async (e) => {
    e.preventDefault()
    
    try {
      await adminAPI.updateUserRole(selectedUser.id, editForm.role)
      toast.success('User role updated successfully')
      setIsEditModalOpen(false)
      fetchUsers()
    } catch (error) {
      console.error('Error updating user:', error)
      toast.error(error.response?.data?.message || 'Failed to update user')
    }
  }
  
  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'ROLE_OWNER':
        return 'bg-purple-100 text-purple-800 border-purple-300'
      case 'ROLE_ADMIN':
        return 'bg-blue-100 text-blue-800 border-blue-300'
      case 'ROLE_USER':
        return 'bg-green-100 text-green-800 border-green-300'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300'
    }
  }
  
  const getRoleDisplayName = (role) => {
    return role?.replace('ROLE_', '') || 'N/A'
  }
  
  // Category Management Functions
  const fetchCategories = async () => {
    try {
      setLoading(true)
      const response = await categoryAPI.getAll()
      setCategories(response.data)
    } catch (error) {
      console.error('Error fetching categories:', error)
      toast.error('Failed to load categories')
    } finally {
      setLoading(false)
    }
  }
  
  const handleCreateCategory = async (e) => {
    e.preventDefault()
    try {
      if (editingCategory) {
        await categoryAPI.update(editingCategory.id, categoryForm)
        toast.success('Category updated successfully')
      } else {
        await categoryAPI.create(categoryForm)
        toast.success('Category created successfully')
      }
      setShowCategoryModal(false)
      setEditingCategory(null)
      resetCategoryForm()
      fetchCategories()
    } catch (error) {
      console.error('Error saving category:', error)
      toast.error('Failed to save category')
    }
  }
  
  const handleEditCategory = (category) => {
    if (category.isDefault) {
      toast.error('Cannot edit default categories')
      return
    }
    setEditingCategory(category)
    setCategoryForm({
      name: category.name,
      description: category.description || '',
      color: category.color || '#3B82F6'
    })
    setShowCategoryModal(true)
  }
  
  const handleDeleteCategory = async (id) => {
    const category = categories.find(c => c.id === id)
    if (category?.isDefault) {
      toast.error('Cannot delete default categories')
      return
    }
    
    if (!confirm('Are you sure you want to delete this category?')) return
    
    try {
      await categoryAPI.delete(id)
      toast.success('Category deleted successfully')
      fetchCategories()
    } catch (error) {
      console.error('Error deleting category:', error)
      toast.error('Failed to delete category')
    }
  }
  
  const resetCategoryForm = () => {
    setCategoryForm({ name: '', description: '', color: '#3B82F6' })
  }
  
  const predefinedColors = [
    '#3B82F6', '#EF4444', '#10B981', '#F59E0B',
    '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16',
    '#F97316', '#6366F1', '#14B8A6', '#F43F5E'
  ]

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>
      
      <div className="space-y-6 relative z-10 p-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 bg-clip-text text-transparent drop-shadow-sm">
              Admin Dashboard
            </h1>
            <p className="text-gray-600 mt-1">Manage users, groups, and system settings</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-md">
              <Shield className="w-5 h-5 text-purple-600" />
              <span className="font-semibold text-gray-700">{user?.username}</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <nav className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('users')}
              className={`flex-1 px-6 py-4 font-medium transition-all duration-300 flex items-center justify-center gap-2 ${
                activeTab === 'users'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-purple-600'
              }`}
            >
              <UserCog className="w-5 h-5" />
              <span>User Management</span>
            </button>
            <button
              onClick={() => setActiveTab('groups')}
              className={`flex-1 px-6 py-4 font-medium transition-all duration-300 flex items-center justify-center gap-2 ${
                activeTab === 'groups'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-purple-600'
              }`}
            >
              <UsersIcon className="w-5 h-5" />
              <span>Group Management</span>
            </button>
          </nav>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="group bg-white rounded-2xl shadow-lg border border-purple-100 p-6 hover:shadow-2xl transition-all duration-300 hover:scale-105 hover:border-purple-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-400 to-indigo-400 rounded-full -mr-16 -mt-16 opacity-10 group-hover:opacity-20 transition-opacity"></div>
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className="text-sm font-semibold text-purple-700">Total Users</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">{stats.totalUsers}</p>
              </div>
              <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-indigo-500 rounded-xl shadow-lg flex items-center justify-center transform hover:rotate-12 transition-transform duration-300">
                <Users className="w-7 h-7 text-white" />
              </div>
            </div>
          </div>

          <div className="card bg-gradient-to-br from-green-50 to-emerald-100 border-l-4 border-green-500 hover:shadow-xl transition-all duration-300 hover:scale-105">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-green-700">Total Transactions</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">{stats.totalTransactions || 0}</p>
              </div>
              <div className="w-14 h-14 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl shadow-lg flex items-center justify-center transform hover:rotate-12 transition-transform duration-300">
                <DollarSign className="w-7 h-7 text-white" />
              </div>
            </div>
          </div>

          <div className="group bg-white rounded-2xl shadow-lg border border-green-100 p-6 hover:shadow-2xl transition-all duration-300 hover:scale-105 hover:border-green-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-400 to-emerald-400 rounded-full -mr-16 -mt-16 opacity-10 group-hover:opacity-20 transition-opacity"></div>
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className="text-sm font-semibold text-green-700">Total Transactions</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">{stats.totalTransactions || 0}</p>
              </div>
              <div className="w-14 h-14 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl shadow-lg flex items-center justify-center transform hover:rotate-12 transition-transform duration-300">
                <DollarSign className="w-7 h-7 text-white" />
              </div>
            </div>
          </div>

          <div className="group bg-white rounded-2xl shadow-lg border border-pink-100 p-6 hover:shadow-2xl transition-all duration-300 hover:scale-105 hover:border-pink-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-pink-400 to-rose-400 rounded-full -mr-16 -mt-16 opacity-10 group-hover:opacity-20 transition-opacity"></div>
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className="text-sm font-semibold text-pink-700">Total Categories</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">{stats.totalCategories}</p>
              </div>
              <div className="w-14 h-14 bg-gradient-to-br from-pink-400 to-rose-500 rounded-xl shadow-lg flex items-center justify-center transform hover:rotate-12 transition-transform duration-300">
                <Tag className="w-7 h-7 text-white" />
              </div>
            </div>
          </div>
        </div>

        {activeTab === 'users' && (
          <div className="space-y-6">
            {/* Search Bar */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center shadow-md">
                  <Search className="w-5 h-5 text-white" />
                </div>
                <input
                  type="text"
                  placeholder="Search users by name, email, or role..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1 outline-none text-gray-700 placeholder-gray-400 text-lg font-medium"
                />
              </div>
            </div>
            
            {/* Users Table */}
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-indigo-50 to-purple-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">ID</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Username</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Email</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Role</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {loading ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                          Loading users...
                        </td>
                      </tr>
                    ) : filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                          No users found
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                            #{user.id}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-semibold text-sm">
                                {user.username?.charAt(0).toUpperCase() || 'U'}
                              </div>
                              <span className="text-sm font-medium text-gray-900">{user.username}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Mail className="w-4 h-4" />
                              {user.email}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${getRoleBadgeColor(user.role)}`}>
                              <Shield className="w-3 h-3" />
                              {getRoleDisplayName(user.role)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {user.blocked ? (
                              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-300">
                                <Ban className="w-3 h-3" />
                                Blocked
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 border border-green-300">
                                <UserCheck className="w-3 h-3" />
                                Active
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleEditUser(user)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Edit User"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              
                              {user.blocked ? (
                                <button
                                  onClick={() => handleUnblockUser(user.id)}
                                  className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                  title="Unblock User"
                                >
                                  <UserCheck className="w-4 h-4" />
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleBlockUser(user.id)}
                                  className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                                  title="Block User"
                                  disabled={user.role === 'ROLE_OWNER' || user.role === 'ROLE_ADMIN'}
                                >
                                  <UserX className="w-4 h-4" />
                                </button>
                              )}
                              
                              <button
                                onClick={() => handleDeleteUser(user.id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete User"
                                disabled={user.role === 'ROLE_OWNER'}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            
            {/* User Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="card bg-gradient-to-br from-blue-50 to-indigo-50 border-l-4 border-blue-500">
                <div className="text-sm font-semibold text-blue-700">Total Users</div>
                <div className="text-2xl font-bold text-blue-900">{users.length}</div>
              </div>
              <div className="card bg-gradient-to-br from-green-50 to-emerald-50 border-l-4 border-green-500">
                <div className="text-sm font-semibold text-green-700">Active Users</div>
                <div className="text-2xl font-bold text-green-900">{users.filter(u => !u.blocked).length}</div>
              </div>
              <div className="card bg-gradient-to-br from-red-50 to-rose-50 border-l-4 border-red-500">
                <div className="text-sm font-semibold text-red-700">Blocked Users</div>
                <div className="text-2xl font-bold text-red-900">{users.filter(u => u.blocked).length}</div>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'groups' && (
          <UserGroups />
        )}
      </div>
      
      {/* Edit User Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto transform transition-all">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">User Profile</h2>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-6">
              {loadingUserDetails ? (
                <div className="flex justify-center items-center py-12">
                  <div className="text-gray-500">Loading user details...</div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* User Avatar and Basic Info */}
                  <div className="flex items-center gap-4 pb-6 border-b border-gray-200">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-3xl shadow-lg">
                      {selectedUser?.username?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">{selectedUser?.username}</h3>
                      <p className="text-gray-600">{selectedUser?.email}</p>
                      <div className="mt-2">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${getRoleBadgeColor(selectedUser?.role)}`}>
                          <Shield className="w-3 h-3" />
                          {getRoleDisplayName(selectedUser?.role)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Profile Information Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">User ID</label>
                      <div className="text-gray-900 font-medium">#{selectedUser?.id}</div>
                    </div>
                    
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Status</label>
                      <div>
                        {selectedUser?.blocked ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-300">
                            <Ban className="w-3 h-3" />
                            Blocked
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 border border-green-300">
                            <UserCheck className="w-3 h-3" />
                            Active
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Country</label>
                      <div className="text-gray-900 font-medium">{selectedUser?.country || 'Not Set'}</div>
                    </div>
                    
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Currency</label>
                      <div className="text-gray-900 font-medium">{selectedUser?.currency || 'Not Set'}</div>
                    </div>
                    
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Occupation</label>
                      <div className="text-gray-900 font-medium">{selectedUser?.occupation?.name || 'Not Set'}</div>
                    </div>
                    
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">OAuth User</label>
                      <div className="text-gray-900 font-medium">{selectedUser?.oauthUser ? 'Yes (Google)' : 'No'}</div>
                    </div>
                    
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Created At</label>
                      <div className="text-gray-900 font-medium">
                        {selectedUser?.createdAt ? new Date(selectedUser.createdAt).toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric' 
                        }) : 'N/A'}
                      </div>
                    </div>
                    
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Updated At</label>
                      <div className="text-gray-900 font-medium">
                        {selectedUser?.updatedAt ? new Date(selectedUser.updatedAt).toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric' 
                        }) : 'N/A'}
                      </div>
                    </div>
                  </div>
                  
                  {/* Role Management Section */}
                  <div className="pt-6 border-t border-gray-200">
                    <h4 className="text-lg font-bold text-gray-900 mb-4">Role Management</h4>
                    <form onSubmit={handleUpdateUser} className="space-y-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Change User Role</label>
                        <select
                          value={editForm.role}
                          onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                          required
                        >
                          <option value="ROLE_USER">User</option>
                          <option value="ROLE_ADMIN">Admin</option>
                          {user?.role === 'ROLE_OWNER' && <option value="ROLE_OWNER">Owner</option>}
                        </select>
                        <p className="text-xs text-gray-500 mt-2">Select the role to assign to this user</p>
                      </div>
                      
                      <div className="flex gap-3 pt-4">
                        <button
                          type="button"
                          onClick={() => setIsEditModalOpen(false)}
                          className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
                        >
                          Close
                        </button>
                        <button
                          type="submit"
                          className="flex-1 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all font-semibold shadow-lg"
                        >
                          Update Role
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full transform transition-all">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 rounded-t-2xl flex items-center justify-between">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Tag className="w-6 h-6" />
                {editingCategory ? 'Edit Category' : 'Create Category'}
              </h2>
              <button
                onClick={() => {
                  setShowCategoryModal(false)
                  setEditingCategory(null)
                  resetCategoryForm()
                }}
                className="text-white hover:text-gray-200 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <form onSubmit={handleCreateCategory} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Category Name *
                </label>
                <input
                  type="text"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="e.g., Shopping, Entertainment"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={categoryForm.description}
                  onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="Optional description for this category"
                  rows="3"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Color
                </label>
                <div className="grid grid-cols-6 gap-3 mb-3">
                  {predefinedColors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setCategoryForm({ ...categoryForm, color })}
                      className={`w-full h-10 rounded-lg transition-all ${
                        categoryForm.color === color
                          ? 'ring-4 ring-offset-2 ring-indigo-500 scale-110'
                          : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={categoryForm.color}
                    onChange={(e) => setCategoryForm({ ...categoryForm, color: e.target.value })}
                    className="w-12 h-12 rounded-lg cursor-pointer"
                  />
                  <span className="text-sm text-gray-600 font-mono">{categoryForm.color}</span>
                </div>
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowCategoryModal(false)
                    setEditingCategory(null)
                    resetCategoryForm()
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all font-semibold shadow-lg"
                >
                  {editingCategory ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      <style>{`
        .admin-dashboard-wrapper {
          position: relative;
          min-height: 100vh;
        }
        
        .admin-background {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #F3E8FF 0%, #E0E7FF 50%, #DBEAFE 100%);
          z-index: -1;
        }
        
        .admin-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(70px);
          opacity: 0.25;
          animation: float-admin 25s ease-in-out infinite;
        }
        
        .admin-orb-1 {
          width: 450px;
          height: 450px;
          background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
          top: -150px;
          left: -150px;
        }
        
        .admin-orb-2 {
          width: 380px;
          height: 380px;
          background: linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%);
          bottom: -120px;
          right: -120px;
          animation-delay: 8s;
        }
        
        .admin-orb-3 {
          width: 320px;
          height: 320px;
          background: linear-gradient(135deg, #EC4899 0%, #F472B6 100%);
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          animation-delay: 16s;
        }
        
        @keyframes float-admin {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(40px, -40px) scale(1.15); }
          66% { transform: translate(-30px, 30px) scale(0.9); }
        }
        
        /* Enhanced Tabs Styling */
        .admin-tabs-wrapper {
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(10px);
          border-radius: 16px;
          padding: 8px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.5);
        }
        
        .admin-tabs {
          display: flex;
          gap: 8px;
        }
        
        .admin-tab {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 24px;
          border-radius: 12px;
          font-weight: 600;
          font-size: 0.95rem;
          transition: all 0.3s ease;
          border: none;
          background: transparent;
          color: #64748b;
          cursor: pointer;
          position: relative;
          overflow: hidden;
        }
        
        .admin-tab::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%);
          opacity: 0;
          transition: opacity 0.3s ease;
        }
        
        .admin-tab:hover {
          color: #6366f1;
          transform: translateY(-2px);
        }
        
        .admin-tab:hover::before {
          opacity: 1;
        }
        
        .admin-tab-active {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          color: white;
          box-shadow: 0 8px 20px rgba(99, 102, 241, 0.3);
          transform: translateY(-2px);
        }
        
        .admin-tab-active::before {
          opacity: 0;
        }
        
        .admin-tab span {
          position: relative;
          z-index: 1;
        }
        
        .admin-tab svg {
          position: relative;
          z-index: 1;
        }
      `}</style>
    </div>
  )
}

export default AdminDashboard
