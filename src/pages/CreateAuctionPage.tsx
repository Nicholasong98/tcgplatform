import React, { useState, useRef } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import apiService from '../services/api'
import { CreateAuctionForm } from '../types'

interface CardSearchResult {
  id: number
  name_en?: string
  name_jp: string
  card_id: string
  set_name?: string
  rarity?: string
  image_url?: string
}

const CreateAuctionPage: React.FC = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [formData, setFormData] = useState<CreateAuctionForm>({
    card_id: 0,
    title: '',
    description: '',
    starting_price: 0,
    reserve_price: undefined,
    currency: 'MYR',
    condition: '',
    duration_hours: 168, // 7 days default
  })
  
  const [cardSearch, setCardSearch] = useState('')
  const [selectedCard, setSelectedCard] = useState<CardSearchResult | null>(null)
  const [useReserve, setUseReserve] = useState(false)

  // Search for cards
  const { data: cardSearchResults, isLoading: searchLoading } = useQuery({
    queryKey: ['card-search', cardSearch],
    queryFn: () => apiService.searchCards({ q: cardSearch }),
    enabled: cardSearch.length >= 2,
  })

  // Create auction mutation
  const createAuctionMutation = useMutation({
    mutationFn: (data: CreateAuctionForm) => apiService.createAuction(data),
    onSuccess: (response: any) => {
      queryClient.invalidateQueries({ queryKey: ['auctions'] })
      navigate(`/auctions/${response.auction.id}`)
    },
    onError: (error: any) => {
      console.error('Auction creation failed:', error)
      const errorMessage = error.response?.data?.error || error.message || 'Failed to create auction. Please try again.'
      alert(`Error: ${errorMessage}`)
    }
  })

  const handleCardSelect = (card: CardSearchResult) => {
    setSelectedCard(card)
    setFormData(prev => ({
      ...prev,
      card_id: card.id,
      title: `${card.name_en || card.name_jp} - ${card.set_name || 'Trading Card'}`,
    }))
    setCardSearch('')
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

    if (!formData.starting_price || formData.starting_price <= 0) {
      alert('Please enter a valid starting price')
      return
    }

    if (!formData.condition) {
      alert('Please select a condition')
      return
    }

    // Simplified reserve price validation
    if (useReserve) {
      if (formData.reserve_price === undefined || formData.reserve_price === null) {
        alert('Please enter a reserve price')
        return
      }
      if (formData.reserve_price <= formData.starting_price) {
        alert('Reserve price must be higher than starting price')
        return
      }
    }

    const submitData: CreateAuctionForm = {
      ...formData,
      starting_price: Number(formData.starting_price),
      reserve_price: useReserve && formData.reserve_price ? Number(formData.reserve_price) : undefined,
      duration_hours: Number(formData.duration_hours),
    }

    createAuctionMutation.mutate(submitData)
  }

  const getDurationLabel = (hours: number) => {
    if (hours < 24) return `${hours} hours`
    const days = Math.floor(hours / 24)
    const remainingHours = hours % 24
    if (remainingHours === 0) return `${days} days`
    return `${days} days ${remainingHours} hours`
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Create New Auction
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Card Selection */}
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

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Auction Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter a descriptive title for your auction"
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
                placeholder="Describe the card condition, rarity, and any special features..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>

            {/* Starting Price and Currency */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Starting Price *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.starting_price}
                  onChange={(e) => setFormData(prev => ({ ...prev, starting_price: parseFloat(e.target.value) || 0 }))}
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

            {/* Reserve Price */}
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <input
                  type="checkbox"
                  id="use_reserve"
                  checked={useReserve}
                  onChange={(e) => {
                    setUseReserve(e.target.checked)
                    if (!e.target.checked) {
                      setFormData(prev => ({ ...prev, reserve_price: undefined }))
                    }
                  }}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="use_reserve" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Set Reserve Price (minimum price to sell)
                </label>
              </div>
              
              {useReserve && (
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.reserve_price || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, reserve_price: parseFloat(e.target.value) || undefined }))}
                  placeholder="Enter reserve price"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              )}
            </div>

            {/* Condition and Duration */}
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
                  Auction Duration
                </label>
                <select
                  value={formData.duration_hours}
                  onChange={(e) => setFormData(prev => ({ ...prev, duration_hours: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value={24}>1 day</option>
                  <option value={72}>3 days</option>
                  <option value={120}>5 days</option>
                  <option value={168}>7 days</option>
                  <option value={240}>10 days</option>
                </select>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {getDurationLabel(formData.duration_hours)}
                </p>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex space-x-4 pt-4">
              <button
                type="submit"
                disabled={createAuctionMutation.isPending}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {createAuctionMutation.isPending ? (
                  <span className="flex items-center justify-center">
                    <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></span>
                    Creating...
                  </span>
                ) : (
                  'Create Auction'
                )}
              </button>
              
              <button
                type="button"
                onClick={() => navigate('/auctions')}
                className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default CreateAuctionPage