import React, { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import apiService from '../../services/api'
import StripeProvider from './StripeProvider'
import PaymentForm from './PaymentForm'
import { Offer } from '../../types'

interface PaymentModalProps {
  isOpen: boolean
  offer: Offer
  onClose: () => void
  onSuccess: (offer: Offer) => void
}

const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, offer, onClose, onSuccess }) => {
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [paymentIntentId, setPaymentIntentId] = useState<string | null>(null)

  // Create payment intent
  const createPaymentIntentMutation = useMutation({
    mutationFn: () => apiService.createPaymentIntent({
      offer_id: offer.id,
      amount: offer.offer_price,
    }),
    onSuccess: (data) => {
      setClientSecret(data.client_secret)
      setPaymentIntentId(data.payment_intent_id)
    },
  })

  // Initialize payment intent when modal opens
  React.useEffect(() => {
    if (isOpen && !clientSecret) {
      createPaymentIntentMutation.mutate()
    }
  }, [isOpen])

  // Reset state when modal closes
  React.useEffect(() => {
    if (!isOpen) {
      setClientSecret(null)
      setPaymentIntentId(null)
    }
  }, [isOpen])

  const handleSuccess = (updatedOffer: Offer) => {
    onSuccess(updatedOffer)
    onClose()
  }

  const handleCancel = () => {
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div 
          className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75 dark:bg-gray-900 dark:bg-opacity-75"
          onClick={handleCancel}
        />

        {/* Modal panel */}
        <div className="inline-block w-full max-w-md p-0 my-8 overflow-hidden text-left align-middle transition-all transform bg-white dark:bg-gray-800 shadow-xl rounded-lg relative">
          {/* Loading state */}
          {createPaymentIntentMutation.isPending && (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-gray-600 dark:text-gray-400">Preparing payment...</p>
            </div>
          )}

          {/* Error state */}
          {createPaymentIntentMutation.isError && (
            <div className="p-6">
              <div className="text-center">
                <span className="text-4xl mb-4 block">❌</span>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Payment Setup Failed
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  {(createPaymentIntentMutation.error as any)?.response?.data?.error || 'Unable to initialize payment'}
                </p>
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {/* Payment form */}
          {clientSecret && (
            <StripeProvider>
              <PaymentForm
                offer={offer}
                onSuccess={handleSuccess}
                onCancel={handleCancel}
              />
            </StripeProvider>
          )}
        </div>
      </div>
    </div>
  )
}

export default PaymentModal