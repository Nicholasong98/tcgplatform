import React, { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import apiService from '../../services/api'
import PaymentModal from '../payments/PaymentModal'
import { Offer } from '../../types'

interface OfferCardProps {
  offer: Offer
  viewType: 'received' | 'sent'
  onOfferUpdate?: (offer: Offer) => void
}

const OfferCard: React.FC<OfferCardProps> = ({ offer, viewType, onOfferUpdate }) => {
  const queryClient = useQueryClient()
  const [showPaymentModal, setShowPaymentModal] = useState(false)

  // Accept offer mutation
  const acceptOfferMutation = useMutation({
    mutationFn: (offerId: number) => apiService.acceptOffer(offerId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['offers'] })
      onOfferUpdate?.(data.offer)
      if (data.offer.status === 'accepted') {
        setShowPaymentModal(true)
      }
    },
  })

  // Reject offer mutation
  const rejectOfferMutation = useMutation({
    mutationFn: (offerId: number) => apiService.rejectOffer(offerId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['offers'] })
      onOfferUpdate?.(data.offer)
    },
  })

  // Withdraw offer mutation
  const withdrawOfferMutation = useMutation({
    mutationFn: (offerId: number) => apiService.withdrawOffer(offerId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['offers'] })
      onOfferUpdate?.(data.offer)
    },
  })

  const handleAcceptOffer = () => {
    if (window.confirm(`Accept offer of ${formatCurrency(offer.offer_price, offer.listing?.currency || 'MYR')}?`)) {
      acceptOfferMutation.mutate(offer.id)
    }
  }

  const handleRejectOffer = () => {
    if (window.confirm('Are you sure you want to reject this offer?')) {
      rejectOfferMutation.mutate(offer.id)
    }
  }

  const handleWithdrawOffer = () => {
    if (window.confirm('Are you sure you want to withdraw this offer?')) {
      withdrawOfferMutation.mutate(offer.id)
    }
  }

  const handlePaymentSuccess = (updatedOffer: Offer) => {
    setShowPaymentModal(false)
    onOfferUpdate?.(updatedOffer)
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'pending': { color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300', label: 'Pending', icon: '⏳' },
      'accepted': { color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300', label: 'Accepted', icon: '✅' },
      'rejected': { color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300', label: 'Rejected', icon: '❌' },
      'withdrawn': { color: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300', label: 'Withdrawn', icon: '↩️' },
      'paid': { color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300', label: 'Paid', icon: '💳' },
      'refunded': { color: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300', label: 'Refunded', icon: '💸' },
    }
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending
    
    return (
      <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${config.color}`}>
        <span className="mr-1">{config.icon}</span>
        {config.label}
      </span>
    )
  }

  const canAcceptOffer = viewType === 'received' && offer.status === 'pending'
  const canRejectOffer = viewType === 'received' && offer.status === 'pending'
  const canWithdrawOffer = viewType === 'sent' && offer.status === 'pending'
  const canPayOffer = viewType === 'sent' && offer.status === 'accepted'

  return (
    <>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-shadow">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <img
              src={offer.listing?.card?.image_url || '/placeholder-card.png'}
              alt={offer.listing?.card?.name_en || offer.listing?.card?.name_jp}
              className="w-16 h-22 object-cover rounded"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/placeholder-card.png'
              }}
            />
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {offer.listing?.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {offer.listing?.card?.name_en || offer.listing?.card?.name_jp}
              </p>
              {viewType === 'received' && offer.buyer && (
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  From: <span className="font-medium">{offer.buyer.username}</span>
                </p>
              )}
              {viewType === 'sent' && offer.listing?.seller && (
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  To: <span className="font-medium">{offer.listing.seller.username}</span>
                </p>
              )}
            </div>
          </div>
          
          <div className="text-right">
            {getStatusBadge(offer.status)}
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
              {formatDate(offer.created_at)}
            </p>
          </div>
        </div>

        {/* Offer Details */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600 dark:text-gray-400">Original Price:</span>
            <span className="font-medium text-gray-900 dark:text-white">
              {formatCurrency(offer.listing?.price || 0, offer.listing?.currency || 'MYR')}
            </span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600 dark:text-gray-400">Offer Price:</span>
            <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
              {formatCurrency(offer.offer_price, offer.listing?.currency || 'MYR')}
            </span>
          </div>

          {offer.listing?.price && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Difference:</span>
              <span className={`font-medium ${
                offer.offer_price < offer.listing.price 
                  ? 'text-green-600 dark:text-green-400' 
                  : 'text-red-600 dark:text-red-400'
              }`}>
                {offer.offer_price < offer.listing.price ? '-' : '+'}
                {formatCurrency(Math.abs(offer.listing.price - offer.offer_price), offer.listing.currency)}
                ({Math.abs(((offer.listing.price - offer.offer_price) / offer.listing.price) * 100).toFixed(1)}%)
              </span>
            </div>
          )}

          {/* Condition */}
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600 dark:text-gray-400">Condition:</span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              offer.listing?.condition === 'Near Mint' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
              offer.listing?.condition === 'Lightly Played' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
              'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300'
            }`}>
              {offer.listing?.condition}
            </span>
          </div>
        </div>

        {/* Message */}
        {offer.message && (
          <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-md">
            <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-1">Message:</h5>
            <p className="text-sm text-gray-700 dark:text-gray-300">{offer.message}</p>
          </div>
        )}

        {/* Payment Info */}
        {(offer.paid_at || offer.refunded_at) && (
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/50 border border-blue-200 dark:border-blue-800 rounded-md">
            {offer.paid_at && (
              <p className="text-sm text-blue-800 dark:text-blue-200">
                💳 Paid on {formatDate(offer.paid_at)}
              </p>
            )}
            {offer.refunded_at && (
              <p className="text-sm text-blue-800 dark:text-blue-200">
                💸 Refunded on {formatDate(offer.refunded_at)}
              </p>
            )}
            {offer.payment_intent_id && (
              <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                Payment ID: {offer.payment_intent_id}
              </p>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 flex space-x-3">
          {canAcceptOffer && (
            <button
              onClick={handleAcceptOffer}
              disabled={acceptOfferMutation.isPending}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
            >
              {acceptOfferMutation.isPending ? 'Accepting...' : 'Accept Offer'}
            </button>
          )}
          
          {canRejectOffer && (
            <button
              onClick={handleRejectOffer}
              disabled={rejectOfferMutation.isPending}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
            >
              {rejectOfferMutation.isPending ? 'Rejecting...' : 'Reject'}
            </button>
          )}
          
          {canWithdrawOffer && (
            <button
              onClick={handleWithdrawOffer}
              disabled={withdrawOfferMutation.isPending}
              className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50"
            >
              {withdrawOfferMutation.isPending ? 'Withdrawing...' : 'Withdraw Offer'}
            </button>
          )}
          
          {canPayOffer && (
            <button
              onClick={() => setShowPaymentModal(true)}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Pay Now
            </button>
          )}
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <PaymentModal
          isOpen={showPaymentModal}
          offer={offer}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </>
  )
}

export default OfferCard