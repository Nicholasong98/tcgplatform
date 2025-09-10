import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiService from '../services/api'
import { Transaction } from '../types'

const TransactionHistoryPage: React.FC = () => {
  const queryClient = useQueryClient()
  const [filters, setFilters] = useState({
    page: 1,
    per_page: 10,
    status: '',
    role: '',
    date_from: '',
    date_to: '',
  })
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null)

  // Fetch transaction history
  const { data: transactionData, isLoading } = useQuery({
    queryKey: ['transaction-history', filters],
    queryFn: () => apiService.getTransactionHistory(),
  })

  // Create refund mutation
  const createRefundMutation = useMutation({
    mutationFn: ({ offerId, reason }: { offerId: number; reason?: string }) =>
      apiService.createRefund({ offer_id: offerId, reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transaction-history'] })
    },
  })

  const transactions = transactionData?.data || []
  const pagination = transactionData?.pagination

  const handleRefund = (transaction: Transaction, reason?: string) => {
    if (window.confirm('Are you sure you want to request a refund for this transaction?')) {
      createRefundMutation.mutate({ offerId: transaction.id, reason })
    }
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'paid': { color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300', label: 'Paid' },
      'pending': { color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300', label: 'Pending' },
      'refunded': { color: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300', label: 'Refunded' },
      'failed': { color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300', label: 'Failed' },
    }
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending
    
    return (
      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${config.color}`}>
        {config.label}
      </span>
    )
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount)
  }

  const TransactionCard = ({ transaction }: { transaction: Transaction }) => (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-3">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Transaction #{transaction.id}
            </h3>
            {getStatusBadge(transaction.status)}
          </div>
          
          <div className="mt-2 space-y-1 text-sm text-gray-600 dark:text-gray-400">
            <p><span className="font-medium">Amount:</span> {formatCurrency(transaction.amount, transaction.currency)}</p>
            <p><span className="font-medium">Role:</span> {transaction.user_role}</p>
            <p><span className="font-medium">Date:</span> {new Date(transaction.created_at).toLocaleDateString()}</p>
            {transaction.payment_intent_id && (
              <p><span className="font-medium">Payment ID:</span> {transaction.payment_intent_id}</p>
            )}
            {transaction.refund_id && (
              <p><span className="font-medium">Refund ID:</span> {transaction.refund_id}</p>
            )}
          </div>
        </div>
        
        <div className="flex flex-col space-y-2">
          <button
            onClick={() => setSelectedTransaction(transaction)}
            className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            View Details
          </button>
          
          {transaction.status === 'paid' && transaction.user_role === 'buyer' && (
            <button
              onClick={() => handleRefund(transaction)}
              disabled={createRefundMutation.isPending}
              className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
            >
              {createRefundMutation.isPending ? 'Processing...' : 'Request Refund'}
            </button>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Transaction History 💳
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          View your payment history and manage refunds
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {transactions.filter(t => t.status === 'paid').length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Successful Payments
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {formatCurrency(
              transactions.filter(t => t.status === 'paid').reduce((sum, t) => sum + t.amount, 0),
              transactions[0]?.currency || 'MYR'
            )}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Total Spent
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
            {transactions.filter(t => t.status === 'pending').length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Pending Transactions
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-red-600 dark:text-red-400">
            {transactions.filter(t => t.status === 'refunded').length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Refunded
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value, page: 1 }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">All Statuses</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="refunded">Refunded</option>
              <option value="failed">Failed</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Role
            </label>
            <select
              value={filters.role}
              onChange={(e) => setFilters(prev => ({ ...prev, role: e.target.value, page: 1 }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">All Roles</option>
              <option value="buyer">As Buyer</option>
              <option value="seller">As Seller</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              From Date
            </label>
            <input
              type="date"
              value={filters.date_from}
              onChange={(e) => setFilters(prev => ({ ...prev, date_from: e.target.value, page: 1 }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              To Date
            </label>
            <input
              type="date"
              value={filters.date_to}
              onChange={(e) => setFilters(prev => ({ ...prev, date_to: e.target.value, page: 1 }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Per Page
            </label>
            <select
              value={filters.per_page}
              onChange={(e) => setFilters(prev => ({ ...prev, per_page: Number(e.target.value), page: 1 }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value={10}>10 per page</option>
              <option value={25}>25 per page</option>
              <option value={50}>50 per page</option>
            </select>
          </div>
        </div>
        
        <div className="mt-4 flex justify-end">
          <button
            onClick={() => setFilters({
              page: 1,
              per_page: 10,
              status: '',
              role: '',
              date_from: '',
              date_to: '',
            })}
            className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Transactions */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Loading transactions...</p>
        </div>
      ) : transactions.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-12 text-center border border-gray-200 dark:border-gray-700">
          <div className="text-6xl mb-4">💳</div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No transactions found
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            You haven't made any payments yet.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {transactions.map((transaction) => (
            <TransactionCard key={transaction.id} transaction={transaction} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Showing {((pagination.page - 1) * pagination.per_page) + 1} to {Math.min(pagination.page * pagination.per_page, pagination.total)} of {pagination.total} transactions
            </div>
            
            <div className="flex space-x-2">
              <button
                onClick={() => setFilters(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={pagination.page === 1}
                className="px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50"
              >
                Previous
              </button>
              
              <span className="px-3 py-1 text-sm bg-blue-600 text-white rounded">
                {pagination.page} of {pagination.pages}
              </span>
              
              <button
                onClick={() => setFilters(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={pagination.page === pagination.pages}
                className="px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Transaction Detail Modal */}
      {selectedTransaction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                Transaction Details
              </h3>
              <button
                onClick={() => setSelectedTransaction(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <span className="text-2xl">×</span>
              </button>
            </div>

            <div className="space-y-6">
              {/* Transaction Info */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Transaction Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Transaction ID:</span>
                    <p className="text-gray-900 dark:text-white">#{selectedTransaction.id}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Status:</span>
                    <div className="mt-1">{getStatusBadge(selectedTransaction.status)}</div>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Amount:</span>
                    <p className="text-gray-900 dark:text-white font-semibold">
                      {formatCurrency(selectedTransaction.amount, selectedTransaction.currency)}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Your Role:</span>
                    <p className="text-gray-900 dark:text-white capitalize">{selectedTransaction.user_role}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Date:</span>
                    <p className="text-gray-900 dark:text-white">
                      {new Date(selectedTransaction.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Listing ID:</span>
                    <p className="text-gray-900 dark:text-white">#{selectedTransaction.listing_id}</p>
                  </div>
                </div>
              </div>

              {/* Payment Details */}
              {selectedTransaction.payment_intent_id && (
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Payment Details</h4>
                  <div className="text-sm space-y-2">
                    <div>
                      <span className="font-medium text-gray-700 dark:text-gray-300">Payment Intent ID:</span>
                      <p className="text-gray-900 dark:text-white font-mono text-xs break-all">
                        {selectedTransaction.payment_intent_id}
                      </p>
                    </div>
                    {selectedTransaction.refund_id && (
                      <div>
                        <span className="font-medium text-gray-700 dark:text-gray-300">Refund ID:</span>
                        <p className="text-gray-900 dark:text-white font-mono text-xs break-all">
                          {selectedTransaction.refund_id}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Timeline */}
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Transaction Timeline</h4>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-3 h-3 bg-blue-500 rounded-full mt-1"></div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">Transaction Created</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(selectedTransaction.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  
                  {selectedTransaction.status === 'paid' && (
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 w-3 h-3 bg-green-500 rounded-full mt-1"></div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">Payment Completed</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Payment processed successfully
                        </p>
                      </div>
                    </div>
                  )}
                  
                  {selectedTransaction.status === 'refunded' && (
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 w-3 h-3 bg-gray-500 rounded-full mt-1"></div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">Refund Processed</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Amount refunded to original payment method
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-600">
                <button
                  onClick={() => setSelectedTransaction(null)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Close
                </button>
                
                {selectedTransaction.status === 'paid' && selectedTransaction.user_role === 'buyer' && (
                  <button
                    onClick={() => {
                      handleRefund(selectedTransaction)
                      setSelectedTransaction(null)
                    }}
                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                  >
                    Request Refund
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TransactionHistoryPage