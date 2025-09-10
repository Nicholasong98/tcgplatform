import React, { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import apiService from '../services/api'
import socketService from '../services/socket'
import { useNotificationStore } from '../stores/notificationStore'
import { WishlistItem } from '../types'

const WishlistPage: React.FC = () => {
  const queryClient = useQueryClient()
  const { addNotification } = useNotificationStore()
  const [showAvailableOnly, setShowAvailableOnly] = useState(false)
  const [realtimeUpdates, setRealtimeUpdates] = useState(0) // Force re-render counter

  // Setup real-time listeners
  useEffect(() => {
    // Listen for wishlist updates
    socketService.onNotification((notification) => {
      if (notification.type === 'wishlist_item_available') {
        addNotification(notification)
        // Invalidate and refetch wishlist data
        queryClient.invalidateQueries({ queryKey: ['wishlist'] })
        queryClient.invalidateQueries({ queryKey: ['wishlist-available'] })
        setRealtimeUpdates(prev => prev + 1)
      }
    })

    // Listen for listing updates that might affect wishlist
    socketService.onListingUpdate((listing) => {
      // Check if this listing matches any wishlist items
      queryClient.invalidateQueries({ queryKey: ['wishlist-available'] })
    })

    return () => {
      socketService.removeListener('notification')
      socketService.removeListener('listing_update')
    }
  }, [])

  // Fetch wishlist items
  const { data: wishlistData, isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: () => apiService.getWishlist(),
  })

  // Fetch available wishlist items
  const { data: availableData } = useQuery({
    queryKey: ['wishlist-available'],
    queryFn: () => apiService.getAvailableWishlistItems(),
    enabled: showAvailableOnly,
  })

  // Remove from wishlist mutation
  const removeFromWishlistMutation = useMutation({
    mutationFn: (id: number) => apiService.removeFromWishlist(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] })
      queryClient.invalidateQueries({ queryKey: ['wishlist-available'] })
    },
  })

  // Update wishlist item mutation
  const updateWishlistMutation = useMutation({
    mutationFn: ({ id, updates }: { id: number; updates: { max_price?: number; condition_preference?: string } }) =>
      apiService.updateWishlistItem(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] })
    },
  })

  const wishlistItems = wishlistData?.data || []
  const availableItems = availableData?.available_items || []
  const displayItems = showAvailableOnly ? availableItems : wishlistItems

  const WishlistItemCard = ({ item, isAvailable }: { item: WishlistItem; isAvailable?: boolean }) => {
    const [isEditing, setIsEditing] = useState(false)
    const [editValues, setEditValues] = useState({
      max_price: item.max_price || '',
      condition_preference: item.condition_preference || '',
    })

    const handleEdit = () => {
      if (isEditing) {
        // Save changes
        const updates: any = {}
        if (editValues.max_price !== '') updates.max_price = Number(editValues.max_price)
        if (editValues.condition_preference !== '') updates.condition_preference = editValues.condition_preference
        
        updateWishlistMutation.mutate({ id: item.id, updates })
      }
      setIsEditing(!isEditing)
    }

    const handleRemove = () => {
      if (window.confirm('Are you sure you want to remove this item from your wishlist?')) {
        removeFromWishlistMutation.mutate(item.id)
      }
    }

    return (
      <div className={`bg-white dark:bg-gray-800 rounded-lg shadow border ${
        isAvailable ? 'border-green-300 dark:border-green-700' : 'border-gray-200 dark:border-gray-700'
      } overflow-hidden hover:shadow-lg transition-shadow`}>
        {isAvailable && (
          <div className="bg-green-100 dark:bg-green-900 px-4 py-2 text-center">
            <span className="text-green-800 dark:text-green-200 font-semibold text-sm">
              ✅ Available for Purchase!
            </span>
          </div>
        )}
        
        <div className="p-4">
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0">
              <img
                src={item.card?.image_url || '/placeholder-card.png'}
                alt={item.card?.name_en || item.card?.name_jp}
                className="w-20 h-28 object-cover rounded border"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/placeholder-card.png'
                }}
              />
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                {item.card?.name_en || item.card?.name_jp}
              </h3>
              
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Card ID: {item.card?.card_id}
              </p>
              
              {item.card?.set_name && (
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Set: {item.card.set_name}
                </p>
              )}
              
              {item.card?.rarity && (
                <span className="inline-block mt-1 px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300">
                  {item.card.rarity}
                </span>
              )}

              {/* Preferences */}
              <div className="mt-3 space-y-2">
                {isEditing ? (
                  <div className="space-y-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Max Price (MYR)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={editValues.max_price}
                        onChange={(e) => setEditValues(prev => ({ ...prev, max_price: e.target.value }))}
                        placeholder="No limit"
                        className="mt-1 w-full px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Preferred Condition
                      </label>
                      <select
                        value={editValues.condition_preference}
                        onChange={(e) => setEditValues(prev => ({ ...prev, condition_preference: e.target.value }))}
                        className="mt-1 w-full px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      >
                        <option value="">Any condition</option>
                        <option value="Near Mint">Near Mint</option>
                        <option value="Lightly Played">Lightly Played</option>
                        <option value="Moderately Played">Moderately Played</option>
                        <option value="Heavily Played">Heavily Played</option>
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {item.max_price && (
                      <div>Max Price: <span className="font-medium">MYR {item.max_price}</span></div>
                    )}
                    {item.condition_preference && (
                      <div>Preferred Condition: <span className="font-medium">{item.condition_preference}</span></div>
                    )}
                  </div>
                )}
              </div>

              {/* Added date */}
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                Added {new Date(item.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-4 flex items-center justify-between">
            <div className="flex space-x-2">
              <button
                onClick={handleEdit}
                disabled={updateWishlistMutation.isPending}
                className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {isEditing ? (updateWishlistMutation.isPending ? 'Saving...' : 'Save') : 'Edit'}
              </button>
              
              {isEditing && (
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="flex space-x-2">
              {isAvailable && (
                <Link
                  to={`/marketplace?card_id=${item.card?.id}`}
                  className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  View Listings
                </Link>
              )}
              
              <button
                onClick={handleRemove}
                disabled={removeFromWishlistMutation.isPending}
                className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
              >
                {removeFromWishlistMutation.isPending ? 'Removing...' : 'Remove'}
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              My Wishlist ❤️
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Keep track of cards you want to buy
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2 text-sm">
              <input
                type="checkbox"
                checked={showAvailableOnly}
                onChange={(e) => setShowAvailableOnly(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-gray-700 dark:text-gray-300">Show available only</span>
            </label>
            
            <Link
              to="/marketplace"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Browse Marketplace
            </Link>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {wishlistItems.length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Total Items
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {availableItems.length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Available Now
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            {wishlistItems.filter(item => item.max_price).length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            With Price Limits
          </div>
        </div>
      </div>

      {/* Wishlist Items */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Loading wishlist...</p>
        </div>
      ) : displayItems.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-12 text-center border border-gray-200 dark:border-gray-700">
          <div className="text-6xl mb-4">💔</div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            {showAvailableOnly ? 'No available items' : 'Your wishlist is empty'}
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {showAvailableOnly 
              ? 'None of your wishlist items are currently available for purchase.'
              : 'Start building your collection by adding cards to your wishlist!'
            }
          </p>
          {!showAvailableOnly && (
            <Link
              to="/marketplace"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Browse Marketplace
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {displayItems.map((item) => (
            <WishlistItemCard
              key={item.id}
              item={item}
              isAvailable={showAvailableOnly || availableItems.some(a => a.id === item.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default WishlistPage