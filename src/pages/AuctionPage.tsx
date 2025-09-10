import React, { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import apiService from '../services/api'
import { useAuthStore } from '../stores/authStore'
import { Auction, SearchFilters } from '../types'

const AuctionPage: React.FC = () => {
  const queryClient = useQueryClient()
  const { isAuthenticated } = useAuthStore()
  const [filters, setFilters] = useState({
    page: 1,
    per_page: 20,
    status: 'active',
    sort_by: 'end_time',
    sort_order: 'asc'
  })
  const [searchQuery, setSearchQuery] = useState('')

  // Fetch auctions
  const { data: auctionsData, isLoading, error } = useQuery({
    queryKey: ['auctions', filters],
    queryFn: () => apiService.getAuctions({ ...filters, q: searchQuery }),
    refetchInterval: 30000, // Refresh every 30 seconds for real-time updates
  })

  // Watch auction mutation
  const watchMutation = useMutation({
    mutationFn: (auctionId: number) => apiService.watchAuction(auctionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auctions'] })
    },
  })

  // Unwatch auction mutation
  const unwatchMutation = useMutation({
    mutationFn: (auctionId: number) => apiService.unwatchAuction(auctionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auctions'] })
    },
  })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setFilters(prev => ({ ...prev, page: 1 }))
  }

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }))
  }

  const formatTimeRemaining = (endTime: string) => {
    const end = new Date(endTime)
    const now = new Date()
    const diff = end.getTime() - now.getTime()

    if (diff <= 0) return 'Ended'

    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

    if (days > 0) return `${days}d ${hours}h`
    if (hours > 0) return `${hours}h ${minutes}m`
    return `${minutes}m`
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
        <div className="container mx-auto px-4">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            Error loading auctions. Please try again later.
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Card Auctions</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Bid on rare cards and create your own auctions
            </p>
          </div>
          {isAuthenticated && (
            <Link
              to="/auctions/create"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              Create Auction
            </Link>
          )}
        </div>

        {/* Search and Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-8">
          <form onSubmit={handleSearch} className="flex gap-4 mb-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search auctions by card name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              Search
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Status
              </label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="active">Active</option>
                <option value="ending_soon">Ending Soon</option>
                <option value="ended">Ended</option>
                <option value="all">All</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Sort By
              </label>
              <select
                value={filters.sort_by}
                onChange={(e) => handleFilterChange('sort_by', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="end_time">Time Remaining</option>
                <option value="current_price">Current Price</option>
                <option value="bid_count">Most Bids</option>
                <option value="created_at">Newest</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Order
              </label>
              <select
                value={filters.sort_order}
                onChange={(e) => handleFilterChange('sort_order', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Per Page
              </label>
              <select
                value={filters.per_page}
                onChange={(e) => handleFilterChange('per_page', parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>
        </div>

        {/* Auctions Grid */}
        {auctionsData?.data && auctionsData.data.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {auctionsData.data.map((auction: any) => (
              <div key={auction.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-200">
                {/* Card Image */}
                <div className="aspect-w-3 aspect-h-4 bg-gray-200 dark:bg-gray-700">
                  <img
                    src={auction.card?.image_url || '/placeholder-card.png'}
                    alt={auction.title}
                    className="w-full h-48 object-cover"
                  />
                </div>

                <div className="p-4">
                  {/* Title */}
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-2 line-clamp-2">
                    {auction.title}
                  </h3>

                  {/* Current Price */}
                  <div className="mb-2">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Current Bid</p>
                    <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
                      {formatCurrency(auction.current_price, auction.currency)}
                    </p>
                  </div>

                  {/* Auction Info */}
                  <div className="space-y-1 mb-3">
                    <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                      <span>Bids:</span>
                      <span>{auction.bid_count}</span>
                    </div>
                    {/* Store formatted time in a variable to avoid repeated calls */}
                    {(() => {
                      const formattedTime = formatTimeRemaining(auction.end_time);
                      return (
                        <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                          <span>Time Left:</span>
                          <span className={`font-medium ${
                            formattedTime.includes('m') && !formattedTime.includes('h') && !formattedTime.includes('d')
                              ? 'text-red-500' 
                              : ''
                          }`}>
                            {formattedTime}
                          </span>
                        </div>
                      );
                    })()}
                    {auction.reserve_price && (
                      <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                        <span>Reserve:</span>
                        <span className={auction.is_reserve_met ? 'text-green-500' : 'text-orange-500'}>
                          {auction.is_reserve_met ? 'Met' : 'Not Met'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="space-y-2">
                    <Link
                      to={`/auctions/${auction.id}`}
                      className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors duration-200 text-center block text-sm"
                    >
                      View & Bid
                    </Link>
                    
                    {isAuthenticated && (
                      <button
                        onClick={() => {
                          if (auction.is_watched) {
                            unwatchMutation.mutate(auction.id)
                          } else {
                            watchMutation.mutate(auction.id)
                          }
                        }}
                        disabled={watchMutation.isPending || unwatchMutation.isPending}
                        className={`w-full py-2 px-4 rounded-md transition-colors duration-200 text-sm ${
                          auction.is_watched
                            ? 'bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-500'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                        }`}
                      >
                        {watchMutation.isPending || unwatchMutation.isPending ? (
                          <span className="flex items-center justify-center">
                            <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></span>
                            Updating...
                          </span>
                        ) : auction.is_watched ? (
                          '👁️ Watching'
                        ) : (
                          '👁️ Watch'
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400 text-lg">No auctions found.</p>
            {isAuthenticated && (
              <Link
                to="/auctions/create"
                className="inline-block mt-4 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors duration-200"
              >
                Create First Auction
              </Link>
            )}
          </div>
        )}

        {/* Pagination */}
        {auctionsData?.pagination && auctionsData.pagination.pages > 1 && (
          <div className="flex justify-center mt-8">
            <nav className="flex space-x-2">
              <button
                onClick={() => handleFilterChange('page', Math.max(1, filters.page - 1))}
                disabled={filters.page === 1}
                className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Previous
              </button>
              
              <span className="px-3 py-2 bg-blue-600 text-white rounded-md">
                {filters.page} of {auctionsData.pagination.pages}
              </span>
              
              <button
                onClick={() => handleFilterChange('page', Math.min(auctionsData.pagination.pages, filters.page + 1))}
                disabled={filters.page === auctionsData.pagination.pages}
                className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Next
              </button>
            </nav>
          </div>
        )}
      </div>
    </div>
  )
}

export default AuctionPage