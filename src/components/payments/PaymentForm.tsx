import React, { useState } from 'react'
import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js'
import { useMutation } from '@tanstack/react-query'
import apiService from '../../services/api'
import { Offer } from '../../types'

interface PaymentFormProps {
  offer: Offer
  onSuccess: (offer: Offer) => void
  onCancel: () => void
}

const PaymentForm: React.FC<PaymentFormProps> = ({ offer, onSuccess, onCancel }) => {
  const stripe = useStripe()
  const elements = useElements()
  const [isProcessing, setIsProcessing] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Confirm payment mutation
  const confirmPaymentMutation = useMutation({
    mutationFn: (paymentIntentId: string) => 
      apiService.confirmPayment({ payment_intent_id: paymentIntentId }),
    onSuccess: (data) => {
      onSuccess(data.offer)
    },
    onError: (error: any) => {
      setErrorMessage(error.response?.data?.error || 'Payment confirmation failed')
      setIsProcessing(false)
    },
  })

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!stripe || !elements) {
      return
    }

    setIsProcessing(true)
    setErrorMessage(null)

    try {
      // Confirm the payment with Stripe
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: 'if_required',
      })

      if (error) {
        setErrorMessage(error.message || 'Payment failed')
        setIsProcessing(false)
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        // Confirm payment with our backend
        await confirmPaymentMutation.mutateAsync(paymentIntent.id)
      } else {
        setErrorMessage('Payment was not completed')
        setIsProcessing(false)
      }
    } catch (error: any) {
      console.error('Payment error:', error)
      setErrorMessage('An unexpected error occurred')
      setIsProcessing(false)
    }
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount)
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Complete Payment
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Securely pay for your TCG card purchase
        </p>
      </div>

      {/* Payment Details */}
      <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">Card:</span>
            <span className="font-medium text-gray-900 dark:text-white">
              {offer.listing?.card?.name_en || offer.listing?.card?.name_jp}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">Seller:</span>
            <span className="font-medium text-gray-900 dark:text-white">
              {offer.listing?.seller?.username}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">Condition:</span>
            <span className="font-medium text-gray-900 dark:text-white">
              {offer.listing?.condition}
            </span>
          </div>
          <div className="flex justify-between text-base font-semibold pt-2 border-t border-gray-200 dark:border-gray-600">
            <span className="text-gray-900 dark:text-white">Total:</span>
            <span className="text-green-600 dark:text-green-400">
              {formatCurrency(offer.offer_price, offer.listing?.currency || 'MYR')}
            </span>
          </div>
        </div>
      </div>

      {/* Payment Form */}
      <form onSubmit={handleSubmit} className="px-6 py-4">
        <div className="space-y-4">
          {/* Payment Element */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Payment Method
            </label>
            <div className="border border-gray-300 dark:border-gray-600 rounded-md p-3">
              <PaymentElement 
                options={{
                  layout: 'tabs',
                  paymentMethodOrder: ['card', 'fpx'],
                }}
              />
            </div>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="p-3 bg-red-50 dark:bg-red-900/50 border border-red-200 dark:border-red-800 rounded-md">
              <div className="flex">
                <div className="flex-shrink-0">
                  <span className="text-red-400">⚠️</span>
                </div>
                <div className="ml-2">
                  <p className="text-sm text-red-800 dark:text-red-200">
                    {errorMessage}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Security Notice */}
          <div className="p-3 bg-blue-50 dark:bg-blue-900/50 border border-blue-200 dark:border-blue-800 rounded-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <span className="text-blue-400">🔒</span>
              </div>
              <div className="ml-2">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  Your payment is secured by Stripe. We don't store your card details.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
          <button
            type="button"
            onClick={onCancel}
            disabled={isProcessing}
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            Cancel
          </button>
          
          <button
            type="submit"
            disabled={!stripe || !elements || isProcessing}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Processing...
              </div>
            ) : (
              `Pay ${formatCurrency(offer.offer_price, offer.listing?.currency || 'MYR')}`
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default PaymentForm