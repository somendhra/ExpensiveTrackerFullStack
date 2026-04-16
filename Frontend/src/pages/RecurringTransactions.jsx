import { useState, useEffect, useRef } from 'react'
import { recurringTransactionAPI, categoryAPI, accountAPI } from '../services/api'
import { Plus, Edit, Trash2, Play, Pause, Calendar, Repeat, Info, AlertCircle, CheckCircle, X } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'
import { formatCurrency as formatCurrencyUtil, getCurrencySymbol } from '../utils/currency'

// Recurring Transactions Page
function RecurringTransactions() {
  const { user } = useAuth()
  const isSubmittingRef = useRef(false)
  const [recurringTransactions, setRecurringTransactions] = useState([])
  const [categories, setCategories] = useState([])
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState(null)
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    type: 'EXPENSE',
    recurrenceType: 'MONTHLY',
    startDate: format(new Date(), 'yyyy-MM-dd'),
    endDate: '',
    notes: '',
    categoryId: '',
    accountId: ''
  })
  const [formErrors, setFormErrors] = useState({})
  const [showHelp, setShowHelp] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [recurringRes, categoriesRes, accountsRes] = await Promise.all([
        recurringTransactionAPI.getAll(),
        categoryAPI.getAll(),
        accountAPI.getAll()
      ])
      
      setRecurringTransactions(recurringRes.data)
      setCategories(categoriesRes.data)
      setAccounts(accountsRes.data)
    } catch (error) {
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const validateForm = () => {
    const errors = {}
    
    // Description validation
    if (!formData.description.trim()) {
      errors.description = 'Description is required'
    } else if (formData.description.trim().length < 3) {
      errors.description = 'Description must be at least 3 characters long'
    } else if (formData.description.trim().length > 200) {
      errors.description = 'Description must be less than 200 characters'
    }
    
    // Amount validation
    if (!formData.amount || formData.amount <= 0) {
      errors.amount = 'Amount must be greater than 0'
    } else if (formData.amount > 999999.99) {
      errors.amount = 'Amount must be less than 9,99,999.99'
    }
    
    // Date validation
    if (!formData.startDate) {
      errors.startDate = 'Start date is required'
    } else {
      const startDate = new Date(formData.startDate)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      if (startDate < today) {
        errors.startDate = 'Start date cannot be in the past'
      }
    }
    
    // End date validation
    if (formData.endDate) {
      const startDate = new Date(formData.startDate)
      const endDate = new Date(formData.endDate)
      
      if (endDate <= startDate) {
        errors.endDate = 'End date must be after start date'
      }
    }
    
    // Category validation
    if (!formData.categoryId) {
      errors.categoryId = 'Category is required'
    }
    
    // Account validation
    if (!formData.accountId) {
      errors.accountId = 'Account is required'
    }
    
    // Notes validation
    if (formData.notes && formData.notes.length > 500) {
      errors.notes = 'Notes must be less than 500 characters'
    }
    
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!validateForm()) {
      toast.error('Please fix the form errors before submitting')
      return
    }
    
    // Double protection against multiple submissions
    if (submitting || isSubmittingRef.current) return
    
    isSubmittingRef.current = true
    setSubmitting(true)
    
    try {
      const data = {
        ...formData,
        amount: parseFloat(formData.amount),
        endDate: formData.endDate || null
      }

      if (editingTransaction) {
        await recurringTransactionAPI.update(editingTransaction.id, data)
        toast.success('Recurring transaction updated successfully')
      } else {
        await recurringTransactionAPI.create(data)
        toast.success('Recurring transaction created successfully')
      }

      setShowModal(false)
      setEditingTransaction(null)
      resetForm()
      
      // Wait a bit before refetching to avoid race conditions
      setTimeout(() => {
        fetchData()
      }, 100)
    } catch (error) {
      toast.error('Failed to save recurring transaction')
    } finally {
      setSubmitting(false)
      isSubmittingRef.current = false
    }
  }

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction)
    setFormData({
      description: transaction.description,
      amount: transaction.amount.toString(),
      type: transaction.type,
      recurrenceType: transaction.recurrenceType,
      startDate: format(new Date(transaction.startDate), 'yyyy-MM-dd'),
      endDate: transaction.endDate ? format(new Date(transaction.endDate), 'yyyy-MM-dd') : '',
      notes: transaction.notes || '',
      categoryId: transaction.categoryId?.toString() || '',
      accountId: transaction.accountId?.toString() || ''
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this recurring transaction?')) {
      try {
        await recurringTransactionAPI.delete(id)
        toast.success('Recurring transaction deleted successfully')
        fetchData()
      } catch (error) {
        toast.error('Failed to delete recurring transaction')
      }
    }
  }

  const handleToggle = async (id) => {
    try {
      await recurringTransactionAPI.toggle(id)
      toast.success('Recurring transaction status updated')
      fetchData()
    } catch (error) {
      toast.error('Failed to update recurring transaction status')
    }
  }

  const handleExecute = async (id) => {
    try {
      await recurringTransactionAPI.execute(id)
      toast.success('Recurring transaction executed successfully')
      fetchData()
    } catch (error) {
      toast.error('Failed to execute recurring transaction')
    }
  }

  const resetForm = () => {
    setFormData({
      description: '',
      amount: '',
      type: 'EXPENSE',
      recurrenceType: 'MONTHLY',
      startDate: format(new Date(), 'yyyy-MM-dd'),
      endDate: '',
      notes: '',
      categoryId: '',
      accountId: ''
    })
    setFormErrors({})
  }

  const formatCurrency = (amount) => {
    const userCountry = user?.country || 'India'
    return formatCurrencyUtil(amount, userCountry)
  }

  const getRecurrenceLabel = (type) => {
    const labels = {
      DAILY: 'Daily',
      WEEKLY: 'Weekly',
      MONTHLY: 'Monthly',
      YEARLY: 'Yearly'
    }
    return labels[type] || type
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="recurring-wrapper">
      <div className="recurring-background">
        <div className="recurring-orb recurring-orb-1"></div>
        <div className="recurring-orb recurring-orb-2"></div>
        <div className="recurring-orb recurring-orb-3"></div>
      </div>
      
      <div className="recurring-content">
      {/* Header with Description and Help */}
      <div className="recurring-header-wrapper">
        <div className="recurring-header-content">
          <h1 className="recurring-title">Recurring Transactions</h1>
          <p className="recurring-description">
            Set up automatic transactions that repeat on a schedule. Perfect for subscriptions, 
            salary payments, rent, utilities, and other regular financial activities. 
            You can pause, resume, or manually execute these transactions as needed.
          </p>
          
          {/* Help Toggle */}
          <button
            onClick={() => setShowHelp(!showHelp)}
            className="help-toggle-btn"
          >
            <Info size={16} className="help-icon" />
            {showHelp ? 'Hide Help' : 'Show Help & Tips'}
          </button>
          
          {/* Help Content */}
          {showHelp && (
            <div className="help-card">
              <h3 className="help-card-title">How Recurring Transactions Work:</h3>
              <ul className="help-list">
                <li>• <strong>Daily:</strong> Transaction repeats every day (e.g., coffee, parking)</li>
                <li>• <strong>Weekly:</strong> Transaction repeats every week (e.g., groceries, gas)</li>
                <li>• <strong>Monthly:</strong> Transaction repeats every month (e.g., rent, salary, subscriptions)</li>
                <li>• <strong>Yearly:</strong> Transaction repeats every year (e.g., insurance, taxes)</li>
              </ul>
              <div className="help-tips">
                <p><strong>Tips:</strong></p>
                <ul className="help-list">
                  <li>• Set an end date for temporary recurring transactions</li>
                  <li>• Use descriptive names to easily identify transactions</li>
                  <li>• Pause transactions instead of deleting them to preserve history</li>
                  <li>• Execute transactions manually if needed before the due date</li>
                </ul>
              </div>
            </div>
          )}
        </div>
        
        <button
          onClick={() => {
            resetForm()
            setEditingTransaction(null)
            setShowModal(true)
          }}
          className="recurring-add-btn"
        >
          <Plus size={20} />
          Add Recurring Transaction
        </button>
      </div>

      {/* Recurring Transactions List */}
      <div className="recurring-table-card">
        <div className="table-container">
          <table className="recurring-table">
            <thead className="table-header">
              <tr>
                <th className="table-header-cell">
                  Description
                </th>
                <th className="table-header-cell">
                  Amount
                </th>
                <th className="table-header-cell">
                  Type
                </th>
                <th className="table-header-cell">
                  Recurrence
                </th>
                <th className="table-header-cell">
                  Next Due
                </th>
                <th className="table-header-cell">
                  Status
                </th>
                <th className="table-header-cell">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="table-body">
              {recurringTransactions.length === 0 ? (
                <tr>
                  <td colSpan="7" className="empty-state">
                    <div className="empty-state-content">
                      <Repeat className="empty-state-icon" size={48} />
                      <h3 className="empty-state-title">No recurring transactions</h3>
                      <p className="empty-state-text">Get started by creating your first recurring transaction.</p>
                      <button
                        onClick={() => {
                          resetForm()
                          setEditingTransaction(null)
                          setShowModal(true)
                        }}
                        className="empty-state-btn"
                      >
                        <Plus size={20} />
                        Add Recurring Transaction
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                recurringTransactions.map((transaction) => (
                <tr key={transaction.id} className="table-row">
                  <td className="table-cell">
                    <div className="transaction-description">
                      {transaction.description}
                    </div>
                    <div className="transaction-details">
                      {transaction.categoryName} • {transaction.accountName}
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className={transaction.type === 'INCOME' ? 'amount-income' : 'amount-expense'}>
                      {transaction.type === 'INCOME' ? '+' : '-'}{formatCurrency(transaction.amount)}
                    </span>
                  </td>
                  <td className="table-cell">
                    <span className={`type-badge ${
                      transaction.type === 'INCOME' ? 'type-income' : 'type-expense'
                    }`}>
                      {transaction.type}
                    </span>
                  </td>
                  <td className="table-cell">
                    <div className="recurrence-info">
                      <Repeat size={16} />
                      {getRecurrenceLabel(transaction.recurrenceType)}
                    </div>
                  </td>
                  <td className="table-cell">
                    <div className="date-info">
                      <Calendar size={16} />
                      {transaction.nextDueDate ? format(new Date(transaction.nextDueDate), 'MMM dd, yyyy') : 'N/A'}
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className={`status-badge ${
                      transaction.isActive ? 'status-active' : 'status-inactive'
                    }`}>
                      {transaction.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="table-cell">
                    <div className="action-buttons">
                      <button
                        onClick={() => handleEdit(transaction)}
                        className="text-violet-600 hover:text-violet-900 p-2 hover:bg-violet-50 rounded-lg transition-all duration-200 transform hover:scale-110"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleToggle(transaction.id)}
                        className={transaction.isActive ? "text-yellow-600 hover:text-yellow-900 p-2 hover:bg-yellow-50 rounded-lg transition-all duration-200 transform hover:scale-110" : "text-green-600 hover:text-green-900 p-2 hover:bg-green-50 rounded-lg transition-all duration-200 transform hover:scale-110"}
                        title={transaction.isActive ? "Pause" : "Resume"}
                      >
                        {transaction.isActive ? <Pause size={16} /> : <Play size={16} />}
                      </button>
                      {transaction.isActive && (
                        <button
                          onClick={() => handleExecute(transaction.id)}
                          className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded-lg transition-all duration-200 transform hover:scale-110"
                          title="Execute Now"
                        >
                          <Play size={16} />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(transaction.id)}
                        className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded-lg transition-all duration-200 transform hover:scale-110"
                      >
                        <Trash2 size={16} />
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

      {/* Modal */}
      {showModal && (
        <div className="recurring-modal-overlay">
          <div className="recurring-modal">
            <div className="modal-header">
              <h2 className="modal-title">
                {editingTransaction ? 'Edit Recurring Transaction' : 'Add Recurring Transaction'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="modal-close-btn"
              >
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="modal-form">
              {/* Description */}
              <div className="form-group">
                <label className="form-label">
                  Description <span className="required-mark">*</span>
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className={`modal-input ${
                    formErrors.description ? 'input-error' : ''
                  }`}
                  placeholder="e.g., Netflix Subscription, Monthly Rent, Salary"
                  maxLength={200}
                />
                <div className="input-footer">
                  {formErrors.description ? (
                    <span className="error-message">
                      <AlertCircle size={14} />
                      {formErrors.description}
                    </span>
                  ) : (
                    <span className="hint-text">
                      Be descriptive to easily identify this transaction
                    </span>
                  )}
                  <span className="char-count">
                    {formData.description.length}/200
                  </span>
                </div>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amount <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-gray-500">{getCurrencySymbol(user?.country || 'India')}</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    max="999999.99"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className={`mt-1 block w-full border rounded-md pl-8 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                      formErrors.amount ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="0.00"
                  />
                </div>
                {formErrors.amount && (
                  <span className="text-sm text-red-600 flex items-center mt-1">
                    <AlertCircle size={14} className="mr-1" />
                    {formErrors.amount}
                  </span>
                )}
              </div>

              {/* Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Transaction Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="EXPENSE">Expense (Money Going Out)</option>
                  <option value="INCOME">Income (Money Coming In)</option>
                </select>
                <span className="text-sm text-gray-500 mt-1">
                  Choose whether this is money you're spending or receiving
                </span>
              </div>

              {/* Recurrence Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Recurrence Frequency <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.recurrenceType}
                  onChange={(e) => setFormData({ ...formData, recurrenceType: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="DAILY">Daily - Every day</option>
                  <option value="WEEKLY">Weekly - Every week</option>
                  <option value="MONTHLY">Monthly - Every month</option>
                  <option value="YEARLY">Yearly - Every year</option>
                </select>
                <span className="text-sm text-gray-500 mt-1">
                  How often should this transaction repeat?
                </span>
              </div>

              {/* Start Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  min={format(new Date(), 'yyyy-MM-dd')}
                  className={`mt-1 block w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    formErrors.startDate ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {formErrors.startDate ? (
                  <span className="text-sm text-red-600 flex items-center mt-1">
                    <AlertCircle size={14} className="mr-1" />
                    {formErrors.startDate}
                  </span>
                ) : (
                  <span className="text-sm text-gray-500 mt-1">
                    When should this recurring transaction begin?
                  </span>
                )}
              </div>

              {/* End Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Date (Optional)
                </label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  min={formData.startDate}
                  className={`mt-1 block w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    formErrors.endDate ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {formErrors.endDate ? (
                  <span className="text-sm text-red-600 flex items-center mt-1">
                    <AlertCircle size={14} className="mr-1" />
                    {formErrors.endDate}
                  </span>
                ) : (
                  <span className="text-sm text-gray-500 mt-1">
                    Leave empty for indefinite recurring transactions
                  </span>
                )}
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  className={`mt-1 block w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    formErrors.categoryId ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select Category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                {formErrors.categoryId ? (
                  <span className="text-sm text-red-600 flex items-center mt-1">
                    <AlertCircle size={14} className="mr-1" />
                    {formErrors.categoryId}
                  </span>
                ) : (
                  <span className="text-sm text-gray-500 mt-1">
                    Choose the category that best describes this transaction
                  </span>
                )}
              </div>

              {/* Account */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Account <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.accountId}
                  onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
                  className={`mt-1 block w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    formErrors.accountId ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select Account</option>
                  {accounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.name} ({account.type})
                    </option>
                  ))}
                </select>
                {formErrors.accountId ? (
                  <span className="text-sm text-red-600 flex items-center mt-1">
                    <AlertCircle size={14} className="mr-1" />
                    {formErrors.accountId}
                  </span>
                ) : (
                  <span className="text-sm text-gray-500 mt-1">
                    Which account will this transaction affect?
                  </span>
                )}
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className={`mt-1 block w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    formErrors.notes ? 'border-red-300' : 'border-gray-300'
                  }`}
                  rows="3"
                  placeholder="Add any additional details about this recurring transaction..."
                  maxLength={500}
                />
                <div className="flex justify-between items-center mt-1">
                  {formErrors.notes ? (
                    <span className="text-sm text-red-600 flex items-center">
                      <AlertCircle size={14} className="mr-1" />
                      {formErrors.notes}
                    </span>
                  ) : (
                    <span className="text-sm text-gray-500">
                      Optional: Add any additional details or reminders
                    </span>
                  )}
                  <span className="text-sm text-gray-400">
                    {formData.notes.length}/500
                  </span>
                </div>
              </div>

              {/* Transaction Summary */}
              {formData.description && formData.amount && formData.recurrenceType && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Transaction Summary</h4>
                  <div className="text-sm text-gray-700 space-y-1">
                    <p><strong>Description:</strong> {formData.description}</p>
                    <p><strong>Amount:</strong> {formatCurrency(formData.amount)} ({formData.type})</p>
                    <p><strong>Frequency:</strong> {getRecurrenceLabel(formData.recurrenceType)}</p>
                    <p><strong>Starts:</strong> {formData.startDate ? format(new Date(formData.startDate), 'MMM dd, yyyy') : 'Not set'}</p>
                    {formData.endDate && (
                      <p><strong>Ends:</strong> {format(new Date(formData.endDate), 'MMM dd, yyyy')}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Form Actions */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false)
                    setFormErrors({})
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      Saving...
                    </>
                  ) : editingTransaction ? (
                    <>
                      <CheckCircle size={16} className="mr-2" />
                      Update Transaction
                    </>
                  ) : (
                    <>
                      <Plus size={16} className="mr-2" />
                      Create Transaction
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
      
      <style>{`
        .recurring-wrapper {
          position: relative;
          min-height: 100vh;
          padding: 2rem;
        }
        
        .recurring-background {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #EDE9FE 0%, #F3E8FF 25%, #E9D5FF 50%, #DDD6FE 75%, #EDE9FE 100%);
          z-index: -1;
        }
        
        .recurring-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.4;
          animation: float-recurring 30s ease-in-out infinite;
        }
        
        .recurring-orb-1 {
          width: 500px;
          height: 500px;
          background: linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%);
          top: -140px;
          right: -140px;
        }
        
        .recurring-orb-2 {
          width: 450px;
          height: 450px;
          background: linear-gradient(135deg, #C084FC 0%, #E879F9 100%);
          bottom: -130px;
          left: -130px;
          animation-delay: 15s;
        }
        
        .recurring-orb-3 {
          width: 400px;
          height: 400px;
          background: linear-gradient(135deg, #A78BFA 0%, #C084FC 100%);
          top: 45%;
          left: 40%;
          animation-delay: 10s;
        }
        
        @keyframes float-recurring {
          0%, 100% { 
            transform: translate(0, 0) scale(1) rotate(0deg);
          }
          33% { 
            transform: translate(55px, -50px) scale(1.18) rotate(10deg);
          }
          66% { 
            transform: translate(-45px, 45px) scale(0.88) rotate(-10deg);
          }
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }

        /* Content Layout */
        .recurring-content {
          position: relative;
          z-index: 10;
        }

        /* Header Styles */
        .recurring-header-wrapper {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 2rem;
          gap: 1.5rem;
        }

        .recurring-header-content {
          flex: 1;
        }

        .recurring-title {
          font-size: 2.25rem;
          font-weight: 800;
          background: linear-gradient(135deg, #8B5CF6 0%, #A855F7 50%, #C084FC 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 0.75rem;
        }

        .recurring-description {
          color: #4B5563;
          line-height: 1.6;
          margin-bottom: 1.25rem;
          max-width: 60rem;
        }

        .help-toggle-btn {
          display: flex;
          align-items: center;
          gap: 0.375rem;
          font-size: 0.9375rem;
          font-weight: 600;
          background: linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          border: none;
          cursor: pointer;
          transition: all 0.2s ease;
          margin-bottom: 1.25rem;
          padding: 0;
        }

        .help-icon {
          color: #8B5CF6;
        }

        .help-toggle-btn:hover {
          opacity: 0.8;
        }

        .help-card {
          background: linear-gradient(135deg, rgba(139, 92, 246, 0.08) 0%, rgba(168, 85, 247, 0.08) 100%);
          border: 2px solid rgba(139, 92, 246, 0.3);
          border-radius: 16px;
          padding: 1.5rem;
          margin-bottom: 1.25rem;
          box-shadow: 0 4px 20px rgba(139, 92, 246, 0.15);
          animation: fadeIn 0.3s ease-out;
        }

        .help-card-title {
          font-weight: 700;
          background: linear-gradient(135deg, #7C3AED 0%, #A855F7 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 0.75rem;
        }

        .help-list {
          font-size: 0.9375rem;
          color: #6B21A8;
          list-style: none;
          padding: 0;
        }

        .help-list li {
          margin-bottom: 0.5rem;
        }

        .help-tips {
          margin-top: 1rem;
          font-size: 0.9375rem;
          color: #6B21A8;
        }

        .recurring-add-btn {
          display: flex;
          align-items: center;
          gap: 0.625rem;
          padding: 0.875rem 1.75rem;
          background: linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%);
          color: white;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 0.9375rem;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 20px rgba(139, 92, 246, 0.3);
          white-space: nowrap;
        }

        .recurring-add-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(139, 92, 246, 0.4);
          background: linear-gradient(135deg, #7C3AED 0%, #9333EA 100%);
        }

        /* Table Styles */
        .recurring-table-card {
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(20px);
          border-radius: 20px;
          overflow: hidden;
          border: 2px solid rgba(255, 255, 255, 0.8);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
        }

        .table-container {
          overflow-x: auto;
          max-height: 650px;
        }

        .table-container::-webkit-scrollbar {
          width: 10px;
          height: 10px;
        }

        .table-container::-webkit-scrollbar-track {
          background: rgba(139, 92, 246, 0.05);
          border-radius: 10px;
        }

        .table-container::-webkit-scrollbar-thumb {
          background: linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%);
          border-radius: 10px;
        }

        .table-container::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(135deg, #7C3AED 0%, #9333EA 100%);
        }

        .recurring-table {
          width: 100%;
          border-collapse: collapse;
        }

        .table-header {
          background: linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(168, 85, 247, 0.15) 100%);
          position: sticky;
          top: 0;
          z-index: 10;
        }

        .table-header-cell {
          padding: 1rem 1.5rem;
          text-align: left;
          font-weight: 700;
          font-size: 0.875rem;
          color: #5B21B6;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 2px solid rgba(139, 92, 246, 0.3);
        }

        .table-body {
          background: white;
        }

        .table-row {
          border-bottom: 1px solid rgba(139, 92, 246, 0.1);
          transition: all 0.2s ease;
        }

        .table-row:hover {
          background: linear-gradient(90deg, rgba(139, 92, 246, 0.05) 0%, rgba(168, 85, 247, 0.05) 100%);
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

        .transaction-details {
          font-size: 0.875rem;
          color: #6B7280;
        }

        .amount-income {
          font-weight: 700;
          color: #10B981;
        }

        .amount-expense {
          font-weight: 700;
          color: #EF4444;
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

        .recurrence-info, .date-info {
          display: flex;
          align-items: center;
          gap: 0.375rem;
          color: #374151;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          padding: 0.375rem 0.875rem;
          border-radius: 9999px;
          font-size: 0.8125rem;
          font-weight: 600;
        }

        .status-active {
          background: rgba(16, 185, 129, 0.15);
          color: #065F46;
        }

        .status-inactive {
          background: rgba(107, 114, 128, 0.15);
          color: #374151;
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
          background: rgba(139, 92, 246, 0.1);
          color: #7C3AED;
        }

        .action-btn-edit:hover {
          background: rgba(139, 92, 246, 0.2);
          transform: scale(1.1);
        }

        .action-btn-pause {
          background: rgba(251, 191, 36, 0.1);
          color: #D97706;
        }

        .action-btn-pause:hover {
          background: rgba(251, 191, 36, 0.2);
          transform: scale(1.1);
        }

        .action-btn-play {
          background: rgba(16, 185, 129, 0.1);
          color: #059669;
        }

        .action-btn-play:hover {
          background: rgba(16, 185, 129, 0.2);
          transform: scale(1.1);
        }

        .action-btn-execute {
          background: rgba(59, 130, 246, 0.1);
          color: #2563EB;
        }

        .action-btn-execute:hover {
          background: rgba(59, 130, 246, 0.2);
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
          margin-bottom: 0.5rem;
        }

        .empty-state-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-top: 1rem;
          padding: 0.75rem 1.5rem;
          background: linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%);
          color: white;
          border: none;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(139, 92, 246, 0.25);
        }

        .empty-state-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(139, 92, 246, 0.35);
        }

        /* Modal Styles */
        .recurring-modal-overlay {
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

        .recurring-modal {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 24px;
          max-width: 550px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          border: 2px solid rgba(255, 255, 255, 0.8);
          box-shadow: 0 25px 50px rgba(139, 92, 246, 0.25);
          animation: fadeIn 0.3s ease-out;
        }

        .recurring-modal::-webkit-scrollbar {
          width: 8px;
        }

        .recurring-modal::-webkit-scrollbar-track {
          background: rgba(139, 92, 246, 0.05);
          border-radius: 10px;
        }

        .recurring-modal::-webkit-scrollbar-thumb {
          background: linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%);
          border-radius: 10px;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.75rem 2rem;
          border-bottom: 2px solid rgba(139, 92, 246, 0.1);
        }

        .modal-title {
          font-size: 1.5rem;
          font-weight: 800;
          background: linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%);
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

        .required-mark {
          color: #EF4444;
        }

        .modal-input {
          width: 100%;
          padding: 0.875rem 1rem;
          border: 2px solid rgba(139, 92, 246, 0.2);
          border-radius: 10px;
          font-size: 0.9375rem;
          background: rgba(255, 255, 255, 0.9);
          transition: all 0.3s ease;
          font-family: inherit;
        }

        .modal-input:focus {
          outline: none;
          border-color: #8B5CF6;
          box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
          background: white;
        }

        .input-error {
          border-color: #EF4444;
        }

        .input-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.875rem;
        }

        .error-message {
          color: #DC2626;
          display: flex;
          align-items: center;
          gap: 0.375rem;
        }

        .hint-text {
          color: #6B7280;
        }

        .char-count {
          color: #9CA3AF;
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .recurring-wrapper {
            padding: 1rem;
          }

          .recurring-header-wrapper {
            flex-direction: column;
          }

          .recurring-title {
            font-size: 1.75rem;
          }

          .recurring-add-btn {
            width: 100%;
            justify-content: center;
          }

          .table-container {
            max-height: 500px;
          }

          .table-cell {
            padding: 0.75rem 1rem;
            font-size: 0.875rem;
          }

          .recurring-modal {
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

export default RecurringTransactions
