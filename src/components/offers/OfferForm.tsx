import React, { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import apiService from '../../services/api'
import { CreateOfferForm, Listing } from '../../types'

interface OfferFormProps {
  listing: Listing
  onSuccess?: () => void
  onCancel?: () => void
}

const OfferForm: React.FC<OfferFormProps> = ({ listing, onSuccess, onCancel }) => {
  const queryClient = useQueryClient()
  const [formData, setFormData] = useState<CreateOfferForm>({
    offer_price: listing.price * 0.9, // Default to 90% of listing price
    message: '',
  })

  const createOfferMutation = useMutation({
    mutationFn: (data: CreateOfferForm) => apiService.createOffer(listing.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['offers'] })
      queryClient.invalidateQueries({ queryKey: ['marketplace-listings'] })
      onSuccess?.()
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (formData.offer_price <= 0) {
      alert('Please enter a valid offer price')
      return
    }

    if (formData.offer_price > listing.price) {
      if (!window.confirm('Your offer is higher than the listing price. Do you want to continue?')) {
        return
      }
    }

    createOfferMutation.mutate(formData)
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount)
  }

  const calculateSavings = () => {
    const savings = listing.price - formData.offer_price
    const percentage = ((savings / listing.price) * 100).toFixed(1)
    return { amount: savings, percentage }
  }

  const savings = calculateSavings()

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Make an Offer
      </h3>

      {/* Listing Info */}
      <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
        <div className="flex items-center space-x-4">
          <img
            src={listing.card?.image_url || '/placeholder-card.png'}
            alt={listing.card?.name_en || listing.card?.name_jp}
            className="w-16 h-22 object-cover rounded"
          />
          <div className="flex-1">
            <h4 className="font-medium text-gray-900 dark:text-white">
              {listing.title}
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {listing.card?.name_en || listing.card?.name_jp}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Seller: {listing.seller?.username}
            </p>
            <div className="mt-2 flex items-center space-x-4">
              <span className="text-lg font-bold text-green-600 dark:text-green-400">
                {formatCurrency(listing.price, listing.currency)}
              </span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                listing.condition === 'Near Mint' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
                listing.condition === 'Lightly Played' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300'
              }`}>
                {listing.condition}
              </span>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Offer Price */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Your Offer Price *
          </label>
          <div className="relative">
            <span className="absolute left-3 top-2 text-gray-500 dark:text-gray-400">
              {listing.currency}
            </span>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={formData.offer_price}
              onChange={(e) => setFormData(prev => ({ ...prev, offer_price: Number(e.target.value) }))}
              className="w-full pl-12 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="0.00"
              required
            />
          </div>
          
          {/* Price Comparison */}
          <div className="mt-2 text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Listing Price:</span>
              <span className="font-medium">{formatCurrency(listing.price, listing.currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Your Offer:</span>
              <span className="font-medium">{formatCurrency(formData.offer_price, listing.currency)}</span>
            </div>
            <div className="flex justify-between pt-1 border-t border-gray-200 dark:border-gray-600">
              <span className="text-gray-600 dark:text-gray-400">
                {savings.amount >= 0 ? 'Savings:' : 'Premium:'}
              </span>
              <span className={`font-medium ${
                savings.amount >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}>
                {savings.amount >= 0 ? '-' : '+'}{formatCurrency(Math.abs(savings.amount), listing.currency)} 
                ({Math.abs(Number(savings.percentage))}%)
              </span>
            </div>
          </div>
        </div>

        {/* Message */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Message to Seller (Optional)
          </label>
          <textarea
            value={formData.message}
            onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
            placeholder="Add a personal message to explain your offer..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
            A polite message can increase your chances of acceptance
          </p>
        </div>

        {/* Offer Guidelines */}
        <div className="p-3 bg-blue-50 dark:bg-blue-900/50 border border-blue-200 dark:border-blue-800 rounded-md">
          <h5 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-1">
            💡 Offer Tips
          </h5>
          <ul className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
            <li>• Be respectful and reasonable with your offer</li>
            <li>• Consider the card's condition and market value</li>
            <li>• Include a message explaining your reasoning</li>
            <li>• Offers are binding once accepted by the seller</li>
          </ul>
        </div>

        {/* Error Message */}
        {createOfferMutation.isError && (
          <div className="p-3 bg-red-50 dark:bg-red-900/50 border border-red-200 dark:border-red-800 rounded-md">
            <p className="text-sm text-red-800 dark:text-red-200">
              {(createOfferMutation.error as any)?.response?.data?.error || 'Failed to create offer'}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-3 pt-4">
          <button
            type="submit"
            disabled={createOfferMutation.isPending}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {createOfferMutation.isPending ? 'Sending Offer...' : 'Send Offer'}
          </button>
          
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  )
}

export default OfferForm