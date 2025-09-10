import React, { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import apiService from '../../services/api'
import PaymentModal from './PaymentModal'
import { Listing } from '../../types'

interface BuyNowButtonProps {
  listing: Listing
  onSuccess?: () => void
  className?: string
}

const BuyNowButton: React.FC<BuyNowButtonProps> = ({ listing, onSuccess, className = '' }) => {
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [offer, setOffer] = useState<any>(null)

  // Create immediate offer mutation (at full price)
  const createImmediateOfferMutation = useMutation({
    mutationFn: () => apiService.createOffer(listing.id, {
      offer_price: listing.price,
      message: 'Buy Now - Full Price Purchase',
    }),
    onSuccess: (data) => {
      setOffer(data.offer)
      setShowPaymentModal(true)
    },
  })

  const handleBuyNow = () => {
    if (window.confirm(`Buy "${listing.title}" for ${listing.currency} ${listing.price}?`)) {
      createImmediateOfferMutation.mutate()
    }
  }

  const handlePaymentSuccess = (updatedOffer: any) => {
    setShowPaymentModal(false)
    setOffer(null)
    onSuccess?.()
  }

  const handlePaymentCancel = () => {
    setShowPaymentModal(false)
    setOffer(null)
  }

  return (
    <>
      <button
        onClick={handleBuyNow}
        disabled={createImmediateOfferMutation.isPending}
        className={`bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 ${className}`}
      >
        {createImmediateOfferMutation.isPending ? (
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Processing...
          </div>
        ) : (
          '🛒 Buy Now'
        )}
      </button>

      {/* Payment Modal */}
      {showPaymentModal && offer && (
        <PaymentModal
          isOpen={showPaymentModal}
          offer={offer}
          onClose={handlePaymentCancel}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </>
  )
}

export default BuyNowButton