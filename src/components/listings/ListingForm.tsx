import React, { useState, useRef } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import apiService from '../../services/api'
import { Listing } from '../../types'

interface ListingFormProps {
  listing?: Listing
  onSuccess?: () => void
  onCancel?: () => void
}

interface CardSearchResult {
  id: number
  name_en?: string
  name_jp: string
  card_id: string
  set_name?: string
  rarity?: string
  image_url?: string
}

const ListingForm: React.FC<ListingFormProps> = ({ listing, onSuccess, onCancel }) => {
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [formData, setFormData] = useState({
    card_id: listing?.card_id || 0,
    title: listing?.title || '',
    description: listing?.description || '',
    price: listing?.price || '',
    currency: listing?.currency || 'MYR',
    condition: listing?.condition || '',
    quantity: listing?.quantity || 1,
    is_active: listing?.is_active ?? true,
  })
  
  const [cardSearch, setCardSearch] = useState('')
  const [selectedCard, setSelectedCard] = useState<CardSearchResult | null>(
    listing?.card ? {
      id: listing.card.id,
      name_en: listing.card.name_en,
      name_jp: listing.card.name_jp,
      card_id: listing.card.card_id,
      set_name: listing.card.set_name,
      rarity: listing.card.rarity,
      image_url: listing.card.image_url,
    } : null
  )
  
  const [images, setImages] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])

  // Search for cards
  const { data: cardSearchResults, isLoading: searchLoading } = useQuery({
    queryKey: ['card-search', cardSearch],
    queryFn: () => apiService.searchCards({ q: cardSearch }),
    enabled: cardSearch.length >= 2,
  })

  // Create/Update listing mutation
  const listingMutation = useMutation({
    mutationFn: async (data: any) => {
      if (listing) {
        return apiService.updateListing(listing.id, data)
      } else {
        return apiService.createListing(data)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-listings'] })
      queryClient.invalidateQueries({ queryKey: ['marketplace-listings'] })
      if (onSuccess) onSuccess()
    },
  })

  const handleCardSelect = (card: CardSearchResult) => {
    setSelectedCard(card)
    setFormData(prev => ({
      ...prev,
      card_id: card.id,
      title: card.name_en || card.name_jp,
    }))
    setCardSearch('')
  }

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length + images.length > 5) {
      alert('Maximum 5 images allowed')
      return
    }

    const validFiles = files.filter(file => {
      if (file.size > 5 * 1024 * 1024) {
        alert(`${file.name} is too large. Maximum size is 5MB.`)
        return false
      }
      if (!file.type.startsWith('image/')) {
        alert(`${file.name} is not an image file.`)
        return false
      }
      return true
    })

    setImages(prev => [...prev, ...validFiles])

    // Create previews
    validFiles.forEach(file => {
      const reader = new FileReader()
      reader.onload = (e) => {
        setImagePreviews(prev => [...prev, e.target?.result as string])
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index))
    setImagePreviews(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedCard) {
      alert('Please select a card')
      return
    }

    if (!formData.title.trim()) {
      alert('Please enter a title')
      return
    }

    if (!formData.price || Number(formData.price) <= 0) {
      alert('Please enter a valid price')
      return
    }

    if (!formData.condition) {
      alert('Please select a condition')
      return
    }

    const submitData: any = {
      ...formData,
      price: Number(formData.price),
      quantity: Number(formData.quantity),
    }

    // If creating new listing and images are provided, upload them first
    if (!listing && images.length > 0) {
      try {
        const uploadPromises = images.map(image => apiService.uploadListingImage(image))
        const uploadResults = await Promise.all(uploadPromises)
        submitData.image_urls = uploadResults.map(result => result.url)
      } catch (error) {
        alert('Failed to upload images. Please try again.')
        return
      }
    }

    listingMutation.mutate(submitData)
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
        {listing ? 'Edit Listing' : 'Create New Listing'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Card Selection */}
        {!listing && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Select Card *
            </label>
            
            {selectedCard ? (
              <div className="flex items-center space-x-4 p-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700">
                <img
                  src={selectedCard.image_url || '/placeholder-card.png'}
                  alt={selectedCard.name_en || selectedCard.name_jp}
                  className="w-16 h-22 object-cover rounded"
                />
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    {selectedCard.name_en || selectedCard.name_jp}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    ID: {selectedCard.card_id}
                  </p>
                  {selectedCard.set_name && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Set: {selectedCard.set_name}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCard(null)}
                  className="text-red-600 hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="relative">
                <input
                  type="text"
                  value={cardSearch}
                  onChange={(e) => setCardSearch(e.target.value)}
                  placeholder="Search for a card by name or ID..."
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
                
                {/* Search Results */}
                {cardSearch.length >= 2 && (
                  <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-y-auto">
                    {searchLoading ? (
                      <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                        Searching...
                      </div>
                    ) : cardSearchResults?.data && cardSearchResults.data.length > 0 ? (
                      cardSearchResults.data.map((card: CardSearchResult) => (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => handleCardSelect(card)}
                          className="w-full flex items-center space-x-3 p-3 hover:bg-gray-100 dark:hover:bg-gray-700 text-left"
                        >
                          <img
                            src={card.image_url || '/placeholder-card.png'}
                            alt={card.name_en || card.name_jp}
                            className="w-12 h-16 object-cover rounded"
                          />
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {card.name_en || card.name_jp}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              ID: {card.card_id}
                            </p>
                            {card.set_name && (
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {card.set_name}
                              </p>
                            )}
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                        No cards found
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Listing Title *
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            placeholder="Enter a descriptive title for your listing"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Describe the card condition, any special features, etc."
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>

        {/* Price and Currency */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Price *
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.price}
              onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
              placeholder="0.00"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Currency
            </label>
            <select
              value={formData.currency}
              onChange={(e) => setFormData(prev => ({ ...prev, currency: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="MYR">MYR (Malaysian Ringgit)</option>
              <option value="USD">USD (US Dollar)</option>
              <option value="EUR">EUR (Euro)</option>
              <option value="JPY">JPY (Japanese Yen)</option>
            </select>
          </div>
        </div>

        {/* Condition and Quantity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Condition *
            </label>
            <select
              value={formData.condition}
              onChange={(e) => setFormData(prev => ({ ...prev, condition: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              required
            >
              <option value="">Select condition</option>
              <option value="Near Mint">Near Mint</option>
              <option value="Lightly Played">Lightly Played</option>
              <option value="Moderately Played">Moderately Played</option>
              <option value="Heavily Played">Heavily Played</option>
              <option value="Damaged">Damaged</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Quantity
            </label>
            <input
              type="number"
              min="1"
              value={formData.quantity}
              onChange={(e) => setFormData(prev => ({ ...prev, quantity: Number(e.target.value) }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
        </div>

        {/* Image Upload (for new listings only) */}
        {!listing && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Additional Images (Optional)
            </label>
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6">
              <div className="text-center">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-blue-600 hover:text-blue-700 dark:text-blue-400"
                >
                  Click to upload images
                </button>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  PNG, JPG up to 5MB each (max 5 images)
                </p>
              </div>
              
              {/* Image Previews */}
              {imagePreviews.length > 0 && (
                <div className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="relative">
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-24 object-cover rounded"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Active Status */}
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="is_active"
            checked={formData.is_active}
            onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label htmlFor="is_active" className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Make this listing active immediately
          </label>
        </div>

        {/* Submit Buttons */}
        <div className="flex space-x-4 pt-4">
          <button
            type="submit"
            disabled={listingMutation.isPending}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {listingMutation.isPending ? 'Saving...' : (listing ? 'Update Listing' : 'Create Listing')}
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

export default ListingForm