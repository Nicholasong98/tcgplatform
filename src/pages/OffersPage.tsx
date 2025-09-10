import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '../stores/authStore'
import apiService from '../services/api'
import OfferCard from '../components/offers/OfferCard'
import { Offer } from '../types'

const OffersPage: React.FC = () => {
  const { user } = useAuthStore()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<'received' | 'sent'>('received')
  const [filters, setFilters] = useState({
    page: 1,
    per_page: 10,
    status: '',
  })

  // Fetch offers
  const { data: offersData, isLoading } = useQuery({
    queryKey: ['offers', filters],
    queryFn: () => apiService.getOffers(),
  })

  const offers = offersData?.data || []
  
  // Filter offers based on active tab
  const receivedOffers = offers.filter((offer: Offer) => 
    offer.listing?.seller_id === user?.id
  )
  
  const sentOffers = offers.filter((offer: Offer) => 
    offer.buyer_id === user?.id
  )

  const displayOffers = activeTab === 'received' ? receivedOffers : sentOffers

  // Filter by status if selected
  const filteredOffers = filters.status 
    ? displayOffers.filter((offer: Offer) => offer.status === filters.status)
    : displayOffers

  const handleOfferUpdate = (updatedOffer: Offer) => {
    queryClient.invalidateQueries({ queryKey: ['offers'] })
    queryClient.invalidateQueries({ queryKey: ['marketplace-listings'] })
    queryClient.invalidateQueries({ queryKey: ['my-listings'] })
  }

  const OfferStats = () => {
    const totalReceived = receivedOffers.length
    const totalSent = sentOffers.length
    const pendingReceived = receivedOffers.filter(o => o.status === 'pending').length
    const pendingSent = sentOffers.filter(o => o.status === 'pending').length
    const acceptedReceived = receivedOffers.filter(o => o.status === 'accepted').length
    const acceptedSent = sentOffers.filter(o => o.status === 'accepted').length

    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {activeTab === 'received' ? totalReceived : totalSent}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Total {activeTab === 'received' ? 'Received' : 'Sent'}
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
            {activeTab === 'received' ? pendingReceived : pendingSent}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Pending
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {activeTab === 'received' ? acceptedReceived : acceptedSent}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Accepted
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            {offers.filter(o => o.status === 'paid').length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Completed
          </div>
        </div>
      </div>
    )
  }

  const FilterControls = () => (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Status Filter
          </label>
          <select
            value={filters.status}
            onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value, page: 1 }))}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
            <option value="withdrawn">Withdrawn</option>
            <option value="paid">Paid</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            onClick={() => setFilters({ page: 1, per_page: 10, status: '' })}
            className="w-full px-4 py-2 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            Clear Filters
          </button>
        </div>

        <div className="flex items-end">
          <button
            onClick={() => queryClient.invalidateQueries({ queryKey: ['offers'] })}
            disabled={isLoading}
            className="w-full px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Offers & Negotiations 💰
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Manage offers on your listings and track your bids
            </p>
          </div>
          
          <div className="text-center">
            <div className="text-sm text-gray-600 dark:text-gray-400">Quick Actions</div>
            <div className="flex space-x-2 mt-2">
              <button
                onClick={() => window.location.href = '/marketplace'}
                className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Browse Cards
              </button>
              <button
                onClick={() => window.location.href = '/listings'}
                className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                My Listings
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <OfferStats />

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('received')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'received'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              Offers Received ({receivedOffers.length})
            </button>
            <button
              onClick={() => setActiveTab('sent')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'sent'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              Offers Sent ({sentOffers.length})
            </button>
          </nav>
        </div>

        {/* Filters */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <FilterControls />
        </div>

        {/* Offers List */}
        <div className="p-6">
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse bg-gray-200 dark:bg-gray-700 h-40 rounded-lg"></div>
              ))}
            </div>
          ) : filteredOffers.length > 0 ? (
            <div className="space-y-6">
              {filteredOffers.map((offer: Offer) => (
                <OfferCard
                  key={offer.id}
                  offer={offer}
                  viewType={activeTab}
                  onOfferUpdate={handleOfferUpdate}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">
                {activeTab === 'received' ? '📥' : '📤'}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {activeTab === 'received' ? 'No offers received' : 'No offers sent'}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {activeTab === 'received'
                  ? 'Create listings to start receiving offers from buyers.'
                  : 'Browse the marketplace and make offers on cards you want to buy.'
                }
              </p>
              <div className="flex justify-center space-x-4">
                {activeTab === 'received' ? (
                  <button
                    onClick={() => window.location.href = '/listings'}
                    className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    Create Listing
                  </button>
                ) : (
                  <button
                    onClick={() => window.location.href = '/marketplace'}
                    className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    Browse Marketplace
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Offer Guidelines */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          💡 Offer Guidelines
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">For Buyers:</h4>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>• Research market prices before making offers</li>
              <li>• Be respectful and reasonable with your offer amounts</li>
              <li>• Include a polite message explaining your reasoning</li>
              <li>• Offers are binding once accepted by the seller</li>
              <li>• You have 24 hours to complete payment after acceptance</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">For Sellers:</h4>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>• Consider all reasonable offers carefully</li>
              <li>• Respond to offers promptly (within 48 hours)</li>
              <li>• You can negotiate by rejecting and suggesting a counter-offer</li>
              <li>• Accepting an offer creates a binding agreement</li>
              <li>• Ensure your card condition matches the listing</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OffersPage