import React, { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import apiService from '../../services/api'

interface AddToWishlistButtonProps {
  cardId: number
  cardName?: string
  className?: string
  onSuccess?: () => void
}

const AddToWishlistButton: React.FC<AddToWishlistButtonProps> = ({
  cardId,
  cardName,
  className = '',
  onSuccess,
}) => {
  const queryClient = useQueryClient()
  const [showModal, setShowModal] = useState(false)
  const [preferences, setPreferences] = useState({
    max_price: '',
    condition_preference: '',
  })

  // Add to wishlist mutation
  const addToWishlistMutation = useMutation({
    mutationFn: (data: { card_id: number; max_price?: number; condition_preference?: string }) =>
      apiService.addToWishlist(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] })
      setShowModal(false)
      setPreferences({ max_price: '', condition_preference: '' })
      if (onSuccess) onSuccess()
    },
  })

  const handleAddToWishlist = () => {
    const data: any = { card_id: cardId }
    
    if (preferences.max_price) {
      data.max_price = Number(preferences.max_price)
    }
    
    if (preferences.condition_preference) {
      data.condition_preference = preferences.condition_preference
    }

    addToWishlistMutation.mutate(data)
  }

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className={`inline-flex items-center space-x-1 px-3 py-2 text-sm font-medium text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 border border-red-300 dark:border-red-600 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors ${className}`}
      >
        <span>❤️</span>
        <span>Add to Wishlist</span>
      </button>

      {/* Add to Wishlist Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Add to Wishlist
            </h3>
            
            {cardName && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Adding <strong>{cardName}</strong> to your wishlist
              </p>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Maximum Price (MYR) - Optional
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={preferences.max_price}
                  onChange={(e) => setPreferences(prev => ({ ...prev, max_price: e.target.value }))}
                  placeholder="No limit"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  You'll be notified when items are available within this price range
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Preferred Condition - Optional
                </label>
                <select
                  value={preferences.condition_preference}
                  onChange={(e) => setPreferences(prev => ({ ...prev, condition_preference: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="">Any condition</option>
                  <option value="Near Mint">Near Mint</option>
                  <option value="Lightly Played">Lightly Played</option>
                  <option value="Moderately Played">Moderately Played</option>
                  <option value="Heavily Played">Heavily Played</option>
                </select>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                <div className="flex items-start space-x-2">
                  <span className="text-blue-500 mt-0.5">💡</span>
                  <div className="text-sm text-blue-700 dark:text-blue-300">
                    <strong>Pro tip:</strong> You'll receive real-time notifications when cards matching your preferences become available!
                  </div>
                </div>
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Cancel
              </button>
              <button
                onClick={handleAddToWishlist}
                disabled={addToWishlistMutation.isPending}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
              >
                {addToWishlistMutation.isPending ? 'Adding...' : 'Add to Wishlist'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default AddToWishlistButton