import { useState, useEffect, useRef } from 'react'
import { transactionAPI, categoryAPI, accountAPI } from '../services/api'
import { Plus, Edit, Trash2, Filter, Search, X } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'
import { formatCurrency as formatCurrencyUtil } from '../utils/currency'

function Transactions() {
  const { user } = useAuth()
  const isSubmittingRef = useRef(false)
  const [transactions, setTransactions] = useState([])
  const [categories, setCategories] = useState([])
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState(null)
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    categoryId: '',
    accountId: '',
    search: ''
  })
  const [formData, setFormData] = useState({
    amount: '',
    description: '',
    type: 'EXPENSE',
    transactionDate: format(new Date(), 'yyyy-MM-dd'),
    notes: '',
    categoryId: '',
    accountId: ''
  })

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    fetchTransactions()
  }, [filters])

  const fetchData = async () => {
    try {
      const [transactionsRes, categoriesRes, accountsRes] = await Promise.all([
        transactionAPI.getAll(),
        categoryAPI.getAll(),
        accountAPI.getAll()
      ])
      
      setTransactions(transactionsRes.data.content || transactionsRes.data)
      setCategories(categoriesRes.data)
      setAccounts(accountsRes.data)
    } catch (error) {
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const fetchTransactions = async () => {
    try {
      const params = {}
      if (filters.startDate) params.startDate = filters.startDate
      if (filters.endDate) params.endDate = filters.endDate
      if (filters.categoryId) params.categoryId = filters.categoryId
      if (filters.accountId) params.accountId = filters.accountId

      const response = await transactionAPI.search(params)
      let filteredTransactions = response.data

      if (filters.search) {
        filteredTransactions = filteredTransactions.filter(transaction =>
          transaction.description.toLowerCase().includes(filters.search.toLowerCase()) ||
          transaction.notes?.toLowerCase().includes(filters.search.toLowerCase())
        )
      }

      setTransactions(filteredTransactions)
    } catch (error) {
      toast.error('Failed to fetch transactions')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    // Double protection against multiple submissions
    if (submitting || isSubmittingRef.current) return
    
    isSubmittingRef.current = true
    setSubmitting(true)
    
    try {
      const data = {
        ...formData,
        amount: parseFloat(formData.amount)
      }

      if (editingTransaction) {
        await transactionAPI.update(editingTransaction.id, data)
        toast.success('Transaction updated successfully')
      } else {
        await transactionAPI.create(data)
        toast.success('Transaction created successfully')
      }

      setShowModal(false)
      setEditingTransaction(null)
      resetForm()
      
      // Wait a bit before refetching to avoid race conditions
      setTimeout(() => {
        fetchTransactions()
      }, 100)
    } catch (error) {
      // Extract and display the actual error message from backend
      const errorMessage = error.response?.data?.message || 
                          error.response?.data || 
                          error.message || 
                          'Failed to save transaction'
      toast.error(errorMessage)
    } finally {
      setSubmitting(false)
      isSubmittingRef.current = false
    }
  }

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction)
    setFormData({
      amount: transaction.amount.toString(),
      description: transaction.description,
      type: transaction.type,
      transactionDate: format(new Date(transaction.transactionDate), 'yyyy-MM-dd'),
      notes: transaction.notes || '',
      categoryId: transaction.categoryId?.toString() || '',
      accountId: transaction.accountId?.toString() || ''
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        await transactionAPI.delete(id)
        toast.success('Transaction deleted successfully')
        fetchTransactions()
      } catch (error) {
        // Extract and display the actual error message from backend
        const errorMessage = error.response?.data?.message || 
                            error.response?.data || 
                            error.message || 
                            'Failed to delete transaction'
        toast.error(errorMessage)
      }
    }
  }

  const resetForm = () => {
    setFormData({
      amount: '',
      description: '',
      type: 'EXPENSE',
      transactionDate: format(new Date(), 'yyyy-MM-dd'),
      notes: '',
      categoryId: '',
      accountId: ''
    })
  }

  const formatCurrency = (amount) => {
    const userCountry = user?.country || 'India'
    return formatCurrencyUtil(amount, userCountry)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="transactions-wrapper">
      <div className="transactions-background">
        <div className="transactions-orb transactions-orb-1"></div>
        <div className="transactions-orb transactions-orb-2"></div>
        <div className="transactions-orb transactions-orb-3"></div>
      </div>
      
      <div className="space-y-6 relative z-10">
      <div className="transactions-header">
        <h1 className="transactions-title">Transactions</h1>
        <button
          onClick={() => {
            resetForm()
            setEditingTransaction(null)
            setShowModal(true)
          }}
          className="transaction-add-btn"
        >
          <Plus size={20} className="mr-2" />
          Add Transaction
        </button>
      </div>

      {/* Filters */}
      <div className="filters-card">
        <div className="filters-header">
          <Filter size={20} className="filter-icon" />
          <h3 className="filters-title">Filters</h3>
        </div>
        <div className="filters-grid">
          <input
            type="date"
            placeholder="Start Date"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            className="filter-input"
          />
          <input
            type="date"
            placeholder="End Date"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            className="filter-input"
          />
          <select
            value={filters.categoryId}
            onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })}
            className="filter-input"
          >
            <option value="">All Categories</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <select
            value={filters.accountId}
            onChange={(e) => setFilters({ ...filters, accountId: e.target.value })}
            className="filter-input"
          >
            <option value="">All Accounts</option>
            {accounts.map(account => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </select>
          <div className="filter-search">
            <Search size={20} className="search-icon" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="filter-input filter-search-input"
            />
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="transactions-table-card">
        <div className="table-container">
          <table className="transactions-table">
            <thead className="table-header">
              <tr>
                <th className="table-header-cell">
                  Date
                </th>
                <th className="table-header-cell">
                  Description
                </th>
                <th className="table-header-cell">
                  Category
                </th>
                <th className="table-header-cell">
                  Account
                </th>
                <th className="table-header-cell">
                  Created By
                </th>
                <th className="table-header-cell">
                  Type
                </th>
                <th className="table-header-cell">
                  Amount
                </th>
                <th className="table-header-cell">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="table-body">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan="8" className="empty-state">
                    <div className="empty-state-content">
                      <Search className="empty-state-icon" size={48} />
                      <h3 className="empty-state-title">No transactions found</h3>
                      <p className="empty-state-text">
                        {Object.values(filters).some(v => v) 
                          ? "Try adjusting your filters or create a new transaction." 
                          : "Get started by creating your first transaction."}
                      </p>
                      {!Object.values(filters).some(v => v) && (
                        <button
                          onClick={() => {
                            resetForm()
                            setEditingTransaction(null)
                            setShowModal(true)
                          }}
                          className="empty-state-btn"
                        >
                          <Plus size={20} className="mr-2" />
                          Add Transaction
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                transactions.map((transaction) => (
                <tr key={transaction.id} className="table-row">
                  <td className="table-cell">
                    {format(new Date(transaction.transactionDate), 'MMM dd, yyyy')}
                  </td>
                  <td className="table-cell">
                    <div className="transaction-description">
                      {transaction.description}
                    </div>
                    {transaction.notes && (
                      <div className="transaction-notes">
                        {transaction.notes}
                      </div>
                    )}
                  </td>
                  <td className="table-cell">
                    <span
                      className="category-badge"
                      style={{ backgroundColor: (transaction.categoryColor || '#999') + '20', color: transaction.categoryColor || '#999' }}
                    >
                      {transaction.categoryName}
                    </span>
                  </td>
                  <td className="table-cell">
                    {transaction.accountName}
                  </td>
                  <td className="table-cell">
                    <div className="user-name">{transaction.username || 'N/A'}</div>
                    {transaction.userEmail && (
                      <div className="user-email">{transaction.userEmail}</div>
                    )}
                  </td>
                  <td className="table-cell">
                    <span className={`type-badge ${transaction.type === 'INCOME' ? 'type-income' : 'type-expense'}`}>
                      {transaction.type}
                    </span>
                  </td>
                  <td className={`table-cell ${transaction.type === 'INCOME' ? 'amount-income' : 'amount-expense'}`}>
                    {transaction.type === 'INCOME' ? '+' : '-'}{formatCurrency(transaction.amount)}
                  </td>
                  <td className="table-cell">
                    <div className="action-buttons">
                      {transaction.canEdit !== false && (
                        <button
                          onClick={() => handleEdit(transaction)}
                          className="action-btn action-btn-edit"
                        >
                          <Edit size={16} />
                        </button>
                      )}
                      {transaction.canDelete !== false && (
                        <button
                          onClick={() => handleDelete(transaction.id)}
                          className="action-btn action-btn-delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Modal */}
      {showModal && (
        <div className="transaction-modal-overlay">
          <div className="transaction-modal">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingTransaction ? 'Edit Transaction' : 'Add New Transaction'}
              </h3>
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingTransaction(null);
                }}
                className="modal-close-btn"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label className="form-label">Amount *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="modal-input"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Description *</label>
                <input
                  type="text"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="modal-input"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Type *</label>
                <select
                  required
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="modal-input"
                >
                  <option value="EXPENSE">Expense</option>
                  <option value="INCOME">Income</option>
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">Date *</label>
                <input
                  type="date"
                  required
                  value={formData.transactionDate}
                  onChange={(e) => setFormData({ ...formData, transactionDate: e.target.value })}
                  className="modal-input"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select
                  required
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  className="modal-input"
                >
                  <option value="">Select Category</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">Account *</label>
                <select
                  required
                  value={formData.accountId}
                  onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
                  className="modal-input"
                >
                  <option value="">Select Account</option>
                  {accounts.map(account => (
                    <option key={account.id} value={account.id}>
                      {account.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="modal-input modal-textarea"
                  rows="3"
                />
              </div>
              
              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="modal-btn modal-btn-cancel"
                >
                  Cancel
                </button>
                <button type="submit" className="modal-btn modal-btn-submit">
                  {editingTransaction ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
      
      <style>{`
        .transactions-wrapper {
          position: relative;
          min-height: 100vh;
          padding: 2rem;
        }
        
        .transactions-background {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #D1FAE5 0%, #A7F3D0 25%, #DBEAFE 50%, #BFDBFE 75%, #E0F2FE 100%);
          z-index: -1;
        }
        
        .transactions-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(75px);
          opacity: 0.35;
          animation: float-trans 26s ease-in-out infinite;
        }
        
        .transactions-orb-1 {
          width: 460px;
          height: 460px;
          background: linear-gradient(135deg, #10B981 0%, #14B8A6 100%);
          top: -130px;
          right: -130px;
        }
        
        .transactions-orb-2 {
          width: 420px;
          height: 420px;
          background: linear-gradient(135deg, #06B6D4 0%, #0EA5E9 100%);
          bottom: -120px;
          left: -120px;
          animation-delay: 13s;
        }
        
        .transactions-orb-3 {
          width: 380px;
          height: 380px;
          background: linear-gradient(135deg, #14B8A6 0%, #06B6D4 100%);
          top: 40%;
          right: 30%;
          animation-delay: 8s;
        }
        
        @keyframes float-trans {
          0%, 100% { 
            transform: translate(0, 0) scale(1) rotate(0deg);
          }
          33% { 
            transform: translate(50px, -45px) scale(1.12) rotate(8deg);
          }
          66% { 
            transform: translate(-40px, 40px) scale(0.92) rotate(-8deg);
          }
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }

        /* Header Styles */
        .transactions-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .transactions-title {
          font-size: 2.25rem;
          font-weight: 800;
          background: linear-gradient(135deg, #10B981 0%, #14B8A6 50%, #06B6D4 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          text-shadow: 0 4px 12px rgba(16, 185, 129, 0.15);
        }

        .transaction-add-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          background: linear-gradient(135deg, #10B981 0%, #14B8A6 100%);
          color: white;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 0.9375rem;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(16, 185, 129, 0.25);
        }

        .transaction-add-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(16, 185, 129, 0.35);
          background: linear-gradient(135deg, #059669 0%, #0D9488 100%);
        }

        /* Filters Card */
        .filters-card {
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(20px);
          border-radius: 20px;
          padding: 1.75rem;
          margin-bottom: 2rem;
          border: 2px solid rgba(255, 255, 255, 0.8);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
        }

        .filters-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
        }

        .filter-icon {
          color: #10B981;
        }

        .filters-title {
          font-size: 1.25rem;
          font-weight: 700;
          background: linear-gradient(135deg, #10B981 0%, #14B8A6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .filters-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.25rem;
        }

        .filter-input {
          width: 100%;
          padding: 0.75rem 1rem;
          border: 2px solid rgba(16, 185, 129, 0.2);
          border-radius: 10px;
          font-size: 0.9375rem;
          background: rgba(255, 255, 255, 0.9);
          transition: all 0.3s ease;
        }

        .filter-input:focus {
          outline: none;
          border-color: #10B981;
          box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
          background: white;
        }

        .filter-search {
          position: relative;
          width: 100%;
        }

        .search-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: #6B7280;
          pointer-events: none;
        }

        .filter-search-input {
          width: 100%;
          padding: 0.75rem 1rem 0.75rem 2.75rem;
          border: 2px solid rgba(16, 185, 129, 0.2);
          border-radius: 10px;
          font-size: 0.9375rem;
          background: rgba(255, 255, 255, 0.9);
          transition: all 0.3s ease;
        }

        .filter-search-input:focus {
          outline: none;
          border-color: #10B981;
          box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
          background: white;
        }

        /* Table Container */
        .transactions-table-card {
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(20px);
          border-radius: 20px;
          overflow: hidden;
          border: 2px solid rgba(255, 255, 255, 0.8);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
        }

        .table-container {
          overflow-x: auto;
          max-height: 600px;
        }

        .table-container::-webkit-scrollbar {
          width: 10px;
          height: 10px;
        }

        .table-container::-webkit-scrollbar-track {
          background: rgba(16, 185, 129, 0.05);
          border-radius: 10px;
        }

        .table-container::-webkit-scrollbar-thumb {
          background: linear-gradient(135deg, #10B981 0%, #14B8A6 100%);
          border-radius: 10px;
        }

        .table-container::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(135deg, #059669 0%, #0D9488 100%);
        }

        /* Table Styles */
        .transactions-table {
          width: 100%;
          border-collapse: collapse;
        }

        .table-header {
          background: linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(20, 184, 166, 0.15) 100%);
          position: sticky;
          top: 0;
          z-index: 10;
        }

        .table-header-cell {
          padding: 1rem 1.5rem;
          text-align: left;
          font-weight: 700;
          font-size: 0.875rem;
          color: #065F46;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 2px solid rgba(16, 185, 129, 0.3);
        }

        .table-body {
          background: white;
        }

        .table-row {
          border-bottom: 1px solid rgba(16, 185, 129, 0.1);
          transition: all 0.2s ease;
        }

        .table-row:hover {
          background: linear-gradient(90deg, rgba(16, 185, 129, 0.05) 0%, rgba(20, 184, 166, 0.05) 100%);
          transform: scale(1.005);
        }

        .table-cell {
          padding: 1rem 1.5rem;
          font-size: 0.9375rem;
          color: #1F2937;
          white-space: nowrap;
        }

        .transaction-description {
          font-weight: 600;
          color: #111827;
          margin-bottom: 0.25rem;
        }

        .transaction-notes {
          font-size: 0.875rem;
          color: #6B7280;
        }

        .category-badge {
          display: inline-flex;
          align-items: center;
          padding: 0.375rem 0.875rem;
          border-radius: 9999px;
          font-size: 0.8125rem;
          font-weight: 600;
        }

        .user-name {
          font-weight: 500;
          color: #111827;
          margin-bottom: 0.125rem;
        }

        .user-email {
          font-size: 0.8125rem;
          color: #6B7280;
        }

        .type-badge {
          display: inline-flex;
          align-items: center;
          padding: 0.375rem 0.875rem;
          border-radius: 9999px;
          font-size: 0.8125rem;
          font-weight: 600;
        }

        .type-income {
          background: rgba(16, 185, 129, 0.15);
          color: #065F46;
        }

        .type-expense {
          background: rgba(239, 68, 68, 0.15);
          color: #991B1B;
        }

        .amount-income {
          font-weight: 700;
          color: #10B981;
        }

        .amount-expense {
          font-weight: 700;
          color: #EF4444;
        }

        .action-buttons {
          display: flex;
          gap: 0.5rem;
        }

        .action-btn {
          padding: 0.5rem;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .action-btn-edit {
          background: rgba(6, 182, 212, 0.1);
          color: #0E7490;
        }

        .action-btn-edit:hover {
          background: rgba(6, 182, 212, 0.2);
          transform: scale(1.1);
        }

        .action-btn-delete {
          background: rgba(239, 68, 68, 0.1);
          color: #DC2626;
        }

        .action-btn-delete:hover {
          background: rgba(239, 68, 68, 0.2);
          transform: scale(1.1);
        }

        /* Empty State */
        .empty-state {
          padding: 4rem 2rem;
          text-align: center;
        }

        .empty-state-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
        }

        .empty-state-icon {
          color: #9CA3AF;
        }

        .empty-state-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: #374151;
        }

        .empty-state-text {
          color: #6B7280;
          font-size: 0.9375rem;
        }

        .empty-state-btn {
          margin-top: 1rem;
          padding: 0.75rem 1.5rem;
          background: linear-gradient(135deg, #10B981 0%, #14B8A6 100%);
          color: white;
          border: none;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(16, 185, 129, 0.25);
        }

        .empty-state-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(16, 185, 129, 0.35);
        }

        /* Modal Styles */
        .transaction-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 50;
          padding: 1rem;
          animation: fadeIn 0.2s ease-out;
        }

        .transaction-modal {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 24px;
          max-width: 500px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          border: 2px solid rgba(255, 255, 255, 0.8);
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
          animation: fadeIn 0.3s ease-out;
        }

        .transaction-modal::-webkit-scrollbar {
          width: 8px;
        }

        .transaction-modal::-webkit-scrollbar-track {
          background: rgba(16, 185, 129, 0.05);
          border-radius: 10px;
        }

        .transaction-modal::-webkit-scrollbar-thumb {
          background: linear-gradient(135deg, #10B981 0%, #14B8A6 100%);
          border-radius: 10px;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.75rem 2rem;
          border-bottom: 2px solid rgba(16, 185, 129, 0.1);
        }

        .modal-title {
          font-size: 1.5rem;
          font-weight: 800;
          background: linear-gradient(135deg, #10B981 0%, #14B8A6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .modal-close-btn {
          padding: 0.5rem;
          border: none;
          background: rgba(239, 68, 68, 0.1);
          color: #DC2626;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .modal-close-btn:hover {
          background: rgba(239, 68, 68, 0.2);
          transform: scale(1.1);
        }

        .modal-form {
          padding: 2rem;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .form-label {
          font-weight: 600;
          font-size: 0.9375rem;
          color: #374151;
        }

        .modal-input {
          width: 100%;
          padding: 0.875rem 1rem;
          border: 2px solid rgba(16, 185, 129, 0.2);
          border-radius: 10px;
          font-size: 0.9375rem;
          background: rgba(255, 255, 255, 0.9);
          transition: all 0.3s ease;
          font-family: inherit;
        }

        .modal-input:focus {
          outline: none;
          border-color: #10B981;
          box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
          background: white;
        }

        .modal-textarea {
          resize: vertical;
          min-height: 80px;
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 0.75rem;
          margin-top: 0.5rem;
        }

        .modal-btn {
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: 10px;
          font-weight: 600;
          font-size: 0.9375rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .modal-btn-cancel {
          background: rgba(107, 114, 128, 0.1);
          color: #374151;
        }

        .modal-btn-cancel:hover {
          background: rgba(107, 114, 128, 0.2);
        }

        .modal-btn-submit {
          background: linear-gradient(135deg, #10B981 0%, #14B8A6 100%);
          color: white;
          box-shadow: 0 4px 15px rgba(16, 185, 129, 0.25);
        }

        .modal-btn-submit:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(16, 185, 129, 0.35);
          background: linear-gradient(135deg, #059669 0%, #0D9488 100%);
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .transactions-wrapper {
            padding: 1rem;
          }

          .transactions-title {
            font-size: 1.75rem;
          }

          .filters-grid {
            grid-template-columns: 1fr;
          }

          .table-container {
            max-height: 500px;
          }

          .table-cell {
            padding: 0.75rem 1rem;
            font-size: 0.875rem;
          }

          .transaction-modal {
            max-width: 100%;
            margin: 1rem;
          }

          .modal-form {
            padding: 1.5rem;
          }
        }
      `}</style>
    </div>
  )
}

export default Transactions



