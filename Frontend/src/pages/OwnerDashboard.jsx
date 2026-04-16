import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { 
  Users, 
  Shield, 
  UserPlus, 
  TrendingUp, 
  Activity,
  Crown,
  CheckCircle,
  XCircle,
  Edit,
  Trash2,
  Mail,
  Send,
  Search
} from 'lucide-react';

const OwnerDashboard = () => {
  const { user } = useAuth();
  
  // Only ROLE_OWNER can access
  if (user?.role !== 'ROLE_OWNER') {
    return <Navigate to="/dashboard" replace />;
  }
  
  const [users, setUsers] = useState([]);
  const [systemStats, setSystemStats] = useState({
    totalAdmins: 0,
    totalUsers: 0,
    totalTransactions: 0
  });
  const [showAddAdmin, setShowAddAdmin] = useState(false);
  const [showEmailComposer, setShowEmailComposer] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [emailData, setEmailData] = useState({ subject: '', message: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [newAdmin, setNewAdmin] = useState({
    username: '',
    email: '',
    password: '',
    firstName: '',
    lastName: ''
  });

  useEffect(() => {
    fetchUsersAndAdmins();
    fetchSystemStats();
  }, []);

  const changeRole = async (userId, currentRole, username) => {
    const targetRole = currentRole === 'ROLE_ADMIN' ? 'ROLE_USER' : 'ROLE_ADMIN';
    const action = currentRole === 'ROLE_ADMIN' ? 'demote to User' : 'promote to Admin';
    
    if (!window.confirm(`Are you sure you want to ${action} "${username}"?`)) {
      return;
    }

    try {
      await api.put(`/admin/users/${userId}/change-role`, { role: targetRole });
      setSuccess(`Successfully ${action === 'demote to User' ? 'demoted' : 'promoted'} ${username}`);
      fetchUsersAndAdmins(); // Refresh the list
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || `Failed to ${action}`);
      setTimeout(() => setError(''), 5000);
    }
  };

  const fetchUsersAndAdmins = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/users-with-groups');
      setUsers(response.data);
      
      // Calculate stats from the data
      const adminsCount = response.data.filter(u => u.role === 'ROLE_ADMIN').length;
      const usersCount = response.data.filter(u => u.role === 'ROLE_USER').length;
      
      setSystemStats(prev => ({
        ...prev,
        totalAdmins: adminsCount,
        totalUsers: usersCount
      }));
    } catch (err) {
      setError('Failed to fetch users and admins');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSystemStats = async () => {
    try {
      // Fetch all transactions to count them
      const response = await api.get('/admin/transactions');
      const transactions = response.data || [];
      
      setSystemStats(prev => ({
        ...prev,
        totalTransactions: transactions.length
      }));
    } catch (err) {
      console.error('Failed to fetch system stats:', err);
      // Keep existing stats on error
    }
  };

  const handleAddAdmin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      // TODO: Replace with actual API endpoint when backend is ready
      // await api.post('/owner/admins', newAdmin);
      
      setSuccess('Admin created successfully!');
      setShowAddAdmin(false);
      setNewAdmin({
        username: '',
        email: '',
        password: '',
        firstName: '',
        lastName: ''
      });
      fetchAdmins();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create admin');
    }
  };

  const handleToggleAdminStatus = async (adminId, currentStatus) => {
    try {
      // TODO: Replace with actual API endpoint when backend is ready
      // await api.patch(`/owner/admins/${adminId}/status`, { isActive: !currentStatus });
      
      setSuccess(`Admin ${currentStatus ? 'deactivated' : 'activated'} successfully`);
      fetchAdmins();
    } catch (err) {
      setError('Failed to update admin status');
    }
  };

  const handleDeleteAdmin = async (adminId) => {
    if (!window.confirm('Are you sure you want to delete this admin? This will also remove all their users.')) {
      return;
    }

    try {
      // TODO: Replace with actual API endpoint when backend is ready
      // await api.delete(`/owner/admins/${adminId}`);
      
      setSuccess('Admin deleted successfully');
      fetchAdmins();
    } catch (err) {
      setError('Failed to delete admin');
    }
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();
    if (selectedUsers.length === 0) {
      setError('Please select at least one recipient');
      return;
    }

    try {
      const response = await api.post('/admin/send-email', {
        recipientIds: selectedUsers,
        subject: emailData.subject,
        message: emailData.message
      });
      
      setSuccess(`Email sent successfully to ${response.data.sentCount} registered email address(es)`);
      setShowEmailComposer(false);
      setSelectedUsers([]);
      setEmailData({ subject: '', message: '' });
      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send emails');
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleSelectUser = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(users.map(u => u.id));
    }
  };

  // Filter users based on search term
  const filteredUsers = users.filter(user => {
    if (!searchTerm) return true;
    
    const search = searchTerm.toLowerCase();
    const username = user.username?.toLowerCase() || '';
    const email = user.email?.toLowerCase() || '';
    const firstName = user.firstName?.toLowerCase() || '';
    const lastName = user.lastName?.toLowerCase() || '';
    const fullName = `${firstName} ${lastName}`.toLowerCase();
    const role = user.role?.toLowerCase().replace('role_', '') || '';
    const adminName = user.adminName?.toLowerCase() || '';
    
    return username.includes(search) || 
           email.includes(search) || 
           firstName.includes(search) || 
           lastName.includes(search) || 
           fullName.includes(search) ||
           role.includes(search) ||
           adminName.includes(search);
  });

  return (
    <div className="owner-dashboard-wrapper">
      <div className="owner-background">
        <div className="owner-orb owner-orb-1"></div>
        <div className="owner-orb owner-orb-2"></div>
        <div className="owner-orb owner-orb-3"></div>
      </div>
      
      <div className="min-h-screen p-3 sm:p-6 relative z-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <Crown className="w-8 h-8 sm:w-10 sm:h-10 text-amber-600 flex-shrink-0" />
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
              System Owner Dashboard
            </h1>
          </div>
          <p className="text-sm sm:text-base text-gray-600 ml-10 sm:ml-13">
            Welcome back, <span className="font-semibold text-amber-700">{user?.username}</span>
          </p>
        </div>

        {/* Alert Messages */}
        {error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded">
            <div className="flex items-center">
              <XCircle className="w-5 h-5 text-red-500 mr-2" />
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 border-l-4 border-green-500 p-4 rounded">
            <div className="flex items-center">
              <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
              <p className="text-green-700">{success}</p>
            </div>
          </div>
        )}

        {/* System Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl shadow-xl p-4 sm:p-6 border-l-4 border-purple-500 hover:scale-105 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-600 text-xs sm:text-sm font-semibold uppercase tracking-wide">Total Admins</p>
                <p className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent mt-1 sm:mt-2">{systemStats.totalAdmins}</p>
              </div>
              <div className="bg-gradient-to-br from-purple-400 to-purple-600 p-2 sm:p-3 rounded-full shadow-lg">
                <Shield className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl shadow-xl p-4 sm:p-6 border-l-4 border-blue-500 hover:scale-105 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-600 text-xs sm:text-sm font-semibold uppercase tracking-wide">Total Users</p>
                <p className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent mt-1 sm:mt-2">{systemStats.totalUsers}</p>
              </div>
              <div className="bg-gradient-to-br from-blue-400 to-blue-600 p-2 sm:p-3 rounded-full shadow-lg">
                <Users className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl shadow-xl p-4 sm:p-6 border-l-4 border-amber-500 sm:col-span-2 lg:col-span-1 hover:scale-105 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-amber-600 text-xs sm:text-sm font-semibold uppercase tracking-wide">Transactions</p>
                <p className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent mt-1 sm:mt-2">{systemStats.totalTransactions}</p>
              </div>
              <div className="bg-gradient-to-br from-amber-400 to-orange-500 p-2 sm:p-3 rounded-full shadow-lg">
                <Activity className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Users and Admins Section */}
        <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-xl p-4 sm:p-6 border-t-4 border-gradient-to-r from-purple-500 to-blue-500">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-2xl font-bold text-gray-800 flex items-center gap-2">
              <Users className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
              All Users & Admins
            </h2>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              <button
                onClick={() => setShowEmailComposer(!showEmailComposer)}
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-blue-800 hover:shadow-xl transition-all shadow-md text-sm sm:text-base transform hover:scale-105"
              >
                <Mail className="w-4 h-4 sm:w-5 sm:h-5" />
                Send Email
              </button>
              <button
                onClick={() => setShowAddAdmin(!showAddAdmin)}
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white px-4 py-2 rounded-lg hover:from-purple-700 hover:to-purple-800 hover:shadow-xl transition-all shadow-md text-sm sm:text-base transform hover:scale-105"
              >
                <UserPlus className="w-4 h-4 sm:w-5 sm:h-5" />
                Add New Admin
              </button>
            </div>
          </div>

          {/* Add Admin Form */}
          {showAddAdmin && (
            <div className="mb-6 bg-purple-50 p-6 rounded-lg border border-purple-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Create New Admin</h3>
              <form onSubmit={handleAddAdmin} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Username *
                  </label>
                  <input
                    type="text"
                    required
                    value={newAdmin.username}
                    onChange={(e) => setNewAdmin({ ...newAdmin, username: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Enter username"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={newAdmin.email}
                    onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="admin@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    First Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newAdmin.firstName}
                    onChange={(e) => setNewAdmin({ ...newAdmin, firstName: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Enter first name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newAdmin.lastName}
                    onChange={(e) => setNewAdmin({ ...newAdmin, lastName: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Enter last name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={newAdmin.password}
                    onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Enter password"
                    minLength="6"
                  />
                </div>

                <div className="flex items-end gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors font-medium"
                  >
                    Create Admin
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddAdmin(false)}
                    className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by username, email, name, role, or admin..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white shadow-sm transition-all duration-200"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              )}
            </div>
            {searchTerm && (
              <p className="mt-2 text-sm text-gray-600">
                Found <span className="font-semibold text-blue-600">{filteredUsers.length}</span> result(s) matching "{searchTerm}"
              </p>
            )}
          </div>

          {/* Email Composer */}
          {showEmailComposer && (
            <div className="mb-6 bg-blue-50 p-6 rounded-lg border border-blue-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Mail className="w-5 h-5 text-blue-600" />
                Send Email to Members
              </h3>
              <div className="mb-4 p-3 bg-blue-100 border border-blue-300 rounded-md">
                <p className="text-sm text-blue-800">
                  📧 <strong>Security Notice:</strong> Emails will be sent to registered email addresses only.
                  Selected: <strong>{selectedUsers.length}</strong> recipient(s)
                </p>
              </div>
              <form onSubmit={handleSendEmail} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    value={emailData.subject}
                    onChange={(e) => setEmailData({ ...emailData, subject: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter email subject"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Message *
                  </label>
                  <textarea
                    required
                    rows="6"
                    value={emailData.message}
                    onChange={(e) => setEmailData({ ...emailData, message: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your message..."
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={selectedUsers.length === 0}
                    className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="w-4 h-4" />
                    Send to {selectedUsers.length} recipient(s)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowEmailComposer(false);
                      setEmailData({ subject: '', message: '' });
                    }}
                    className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Users and Admins List */}
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading users and admins...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>{searchTerm ? `No users found matching "${searchTerm}"` : 'No users found.'}</p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="inline-block min-w-full align-middle">
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={selectedUsers.length === users.length && users.length > 0}
                        onChange={handleSelectAll}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Admin
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(user.id)}
                          onChange={() => handleSelectUser(user.id)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                              user.role === 'ROLE_ADMIN' ? 'bg-purple-100' : 'bg-blue-100'
                            }`}>
                              {user.role === 'ROLE_ADMIN' ? (
                                <Shield className="w-6 h-6 text-purple-600" />
                              ) : (
                                <Users className="w-6 h-6 text-blue-600" />
                              )}
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{user.username}</div>
                            <div className="text-sm text-gray-500">
                              {user.firstName} {user.lastName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{user.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          user.role === 'ROLE_ADMIN' 
                            ? 'bg-purple-100 text-purple-800' 
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {user.role === 'ROLE_ADMIN' ? 'Admin' : 'User'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {user.adminUsername || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => changeRole(user.id, user.role, user.username)}
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg transition-colors ${
                            user.role === 'ROLE_ADMIN'
                              ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                              : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                          }`}
                          title={user.role === 'ROLE_ADMIN' ? 'Demote to User' : 'Promote to Admin'}
                        >
                          {user.role === 'ROLE_ADMIN' ? (
                            <>
                              <Users className="w-4 h-4" />
                              Make User
                            </>
                          ) : (
                            <>
                              <Shield className="w-4 h-4" />
                              Make Admin
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      </div>
      
      <style>{`
        .owner-dashboard-wrapper {
          position: relative;
          min-height: 100vh;
        }
        
        .owner-background {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #FEF3C7 0%, #DBEAFE 50%, #E0E7FF 100%);
          z-index: -1;
        }
        
        .owner-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(70px);
          opacity: 0.4;
          animation: float-owner 28s ease-in-out infinite;
        }
        
        .owner-orb-1 {
          width: 480px;
          height: 480px;
          background: linear-gradient(135deg, #F59E0B 0%, #EF4444 100%);
          top: -150px;
          right: -150px;
        }
        
        .owner-orb-2 {
          width: 400px;
          height: 400px;
          background: linear-gradient(135deg, #8B5CF6 0%, #3B82F6 100%);
          bottom: -120px;
          left: -120px;
          animation-delay: 9s;
        }
        
        .owner-orb-3 {
          width: 350px;
          height: 350px;
          background: linear-gradient(135deg, #EC4899 0%, #A855F7 100%);
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          animation-delay: 18s;
        }
        
        @keyframes float-owner {
          0%, 100% { 
            transform: translate(0, 0) scale(1) rotate(0deg);
          }
          33% { 
            transform: translate(45px, -45px) scale(1.15) rotate(5deg);
          }
          66% { 
            transform: translate(-45px, 45px) scale(0.95) rotate(-5deg);
          }
        }
      `}</style>
    </div>
  );
};

export default OwnerDashboard;
