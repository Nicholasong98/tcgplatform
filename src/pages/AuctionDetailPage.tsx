import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import apiService from '../services/api'
import { Auction, Bid, CreateBidForm } from '../types'
import { useAuthStore } from '../stores/authStore'

const AuctionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const queryClient = useQueryClient()
  
  const [bidAmount, setBidAmount] = useState('')
  const [timeLeft, setTimeLeft] = useState<string>('')
  const [isWatching, setIsWatching] = useState(false)
  const [showBidForm, setShowBidForm] = useState(false)

  // Fetch auction details
  const { data: auctionData, isLoading, error } = useQuery({
    queryKey: ['auction', id],
    queryFn: () => apiService.getAuction(Number(id)),
    enabled: !!id,
    refetchInterval: 30000, // Refresh every 30 seconds
  })

  // Fetch bid history
  const { data: bidHistoryData } = useQuery({
    queryKey: ['auction-bids', id],
    queryFn: () => apiService.getAuctionBids(Number(id)),
    enabled: !!id,
    refetchInterval: 30000,
  })

  // Place bid mutation
  const placeBidMutation = useMutation({
    mutationFn: (data: CreateBidForm) => apiService.placeBid(Number(id), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auction', id] })
      queryClient.invalidateQueries({ queryKey: ['auction-bids', id] })
      setBidAmount('')
      setShowBidForm(false)
    },
  })

  // Watch/unwatch auction mutation
  const watchMutation = useMutation({
    mutationFn: async (watch: boolean) => {
      if (watch) {
        const response = await apiService.watchAuction(Number(id))
        return { isWatching: true, data: response }
      } else {
        await apiService.unwatchAuction(Number(id))
        return { isWatching: false, data: null }
      }
    },
    onSuccess: (response) => {
      setIsWatching(response.isWatching)
      queryClient.invalidateQueries({ queryKey: ['auction', id] })
    },
  })

  const auction = auctionData?.auction
  const bids = bidHistoryData?.bids || []

  // Calculate time remaining
  useEffect(() => {
    if (!auction?.end_time) return

    const updateTimeLeft = () => {
      const now = new Date()
      const endTime = new Date(auction.end_time)
      const diff = endTime.getTime() - now.getTime()

      if (diff <= 0) {
        setTimeLeft('Auction ended')
        return true // Indicates auction has ended
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)

      if (days > 0) {
        setTimeLeft(`${days}d ${hours}h ${minutes}m`)
      } else if (hours > 0) {
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`)
      } else {
        setTimeLeft(`${minutes}m ${seconds}s`)
      }
      return false // Indicates auction is still running
    }

    const hasEnded = updateTimeLeft()
    if (!hasEnded) {
      const interval = setInterval(() => {
        const hasEnded = updateTimeLeft()
        if (hasEnded) {
          clearInterval(interval)
        }
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [auction?.end_time])

  // Check if user is watching this auction
  useEffect(() => {
    if (user && auction?.watchers) {
      const isUserWatching = auction.watchers.some((watch: any) => watch.user_id === user.id);
      setIsWatching(isUserWatching);
    }
  }, [auction?.watchers, user]);

  const handlePlaceBid = () => {
    if (!bidAmount || isNaN(Number(bidAmount))) {
      alert('Please enter a valid bid amount')
      return
    }

    const amount = Number(bidAmount)
    const minimumBid = auction?.current_price ? auction.current_price + 1 : auction?.starting_price

    if (amount < (minimumBid || 0)) {
      alert(`Minimum bid is ${auction?.currency} ${minimumBid}`)
      return
    }

    placeBidMutation.mutate({ amount })
  }

  const canBid = () => {
    // Check if user is logged in
    if (!user) return false
    
    // Check if auction exists and is active
    if (!auction) return false
    
    // Check auction status - only allow bidding on active auctions
    if (auction.status !== 'active') return false
    
    // Check if user is the seller (sellers can't bid on their own auctions)
    if (auction.seller_id === user.id) return false
    
    // Check if auction has ended
    if (new Date(auction.end_time) <= new Date()) return false
    
    return true
  }

  const getStatusBadge = (status: string) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      active: 'bg-green-100 text-green-800',
      ended: 'bg-gray-100 text-gray-800',
      cancelled: 'bg-red-100 text-red-800',
      completed: 'bg-blue-100 text-blue-800',
    }
    return badges[status as keyof typeof badges] || 'bg-gray-100 text-gray-800'
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error || !auction) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Auction Not Found
          </h2>
          <button
            onClick={() => navigate('/auctions')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Back to Auctions
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Card Image and Details */}
          <div className="space-y-6">
            {/* Card Image */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <img
                src={auction.card?.image_url || '/placeholder-card.png'}
                alt={auction.card?.name_en || auction.card?.name_jp}
                className="w-full max-w-md mx-auto rounded-lg"
              />
            </div>

            {/* Card Information */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Card Details
              </h2>
              
              <div className="space-y-3">
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Name:</span>
                  <span className="ml-2 text-gray-900 dark:text-white">
                    {auction.card?.name_en || auction.card?.name_jp}
                  </span>
                </div>
                
                {auction.card?.set_name && (
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Set:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">
                      {auction.card.set_name}
                    </span>
                  </div>
                )}
                
                {auction.card?.rarity && (
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Rarity:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">
                      {auction.card.rarity}
                    </span>
                  </div>
                )}
                
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Condition:</span>
                  <span className="ml-2 text-gray-900 dark:text-white">
                    {auction.condition}
                  </span>
                </div>
              </div>
            </div>

            {/* Seller Information */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Seller Information
              </h2>
              
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">
                    {auction.seller?.username?.[0]?.toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {auction.seller?.username}
                  </p>
                  {auction.seller?.rating_summary && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      ⭐ {auction.seller.rating_summary.average_rating?.toFixed(1)} 
                      ({auction.seller.rating_summary.total_reviews} reviews)
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Auction Details and Bidding */}
          <div className="space-y-6">
            {/* Auction Header */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <div className="flex items-start justify-between mb-4">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {auction.title}
                </h1>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(auction.status)}`}>
                  {auction.status.toUpperCase()}
                </span>
              </div>

              {auction.description && (
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  {auction.description}
                </p>
              )}

              {/* Auction Stats */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Current Price</p>
                  <p className="text-2xl font-bold text-green-600">
                    {auction.currency} {auction.current_price?.toFixed(2)}
                  </p>
                </div>
                
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Time Left</p>
                  <p className="text-xl font-bold text-orange-600">
                    {timeLeft}
                  </p>
                </div>
              </div>

              {/* Bidding Section */}
              {canBid() && (
                <div className="border-t pt-4">
                  <div className="flex items-center space-x-2 mb-4">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Minimum bid: {auction.currency} {((auction.current_price || auction.starting_price) + 1).toFixed(2)}
                    </span>
                  </div>

                  {showBidForm ? (
                    <div className="space-y-3">
                      <input
                        type="number"
                        step="0.01"
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                        placeholder="Enter bid amount"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        disabled={placeBidMutation.isPending}
                      />
                      <div className="flex space-x-2">
                        <button
                          onClick={handlePlaceBid}
                          disabled={placeBidMutation.isPending}
                          className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
                        >
                          {placeBidMutation.isPending ? (
                            <span className="flex items-center justify-center">
                              <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></span>
                              Placing Bid...
                            </span>
                          ) : (
                            'Place Bid'
                          )}
                        </button>
                        <button
                          onClick={() => setShowBidForm(false)}
                          className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
                          disabled={placeBidMutation.isPending}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowBidForm(true)}
                      className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      disabled={placeBidMutation.isPending}
                    >
                      Place Bid
                    </button>
                  )}
                </div>
              )}

              {/* Watch Button */}
              {user && auction.seller_id !== user.id && (
                <div className="border-t pt-4 mt-4">
                  <button
                    onClick={() => watchMutation.mutate(!isWatching)}
                    disabled={watchMutation.isPending}
                    className={`w-full px-4 py-2 rounded-md ${
                      isWatching
                        ? 'bg-gray-600 hover:bg-gray-700 text-white'
                        : 'border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                  >
                    {watchMutation.isPending ? (
                      <span className="flex items-center justify-center">
                        <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></span>
                        Updating...
                      </span>
                    ) : isWatching ? (
                      '👁️ Watching'
                    ) : (
                      '👁️ Watch Auction'
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Bid History */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Bid History ({bids.length} bids)
              </h2>

              {bids.length > 0 ? (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {bids.map((bid: Bid, index: number) => (
                    <div
                      key={bid.id}
                      className={`p-3 rounded-lg ${
                        index === 0 ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' : 'bg-gray-50 dark:bg-gray-700'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-gray-900 dark:text-white">
                            {bid.bidder?.username}
                          </span>
                          {index === 0 && (
                            <span className="px-2 py-1 bg-green-600 text-white text-xs rounded-full">
                              High Bid
                            </span>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-gray-900 dark:text-white">
                            {auction.currency} {bid.amount.toFixed(2)}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {format(new Date(bid.created_at), 'MMM dd, HH:mm')}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600 dark:text-gray-400 text-center py-8">
                  No bids yet. Be the first to bid!
                </p>
              )}
            </div>

            {/* Auction Information */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Auction Information
              </h2>
              
              <div className="space-y-3">
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Started:</span>
                  <span className="ml-2 text-gray-900 dark:text-white">
                    {format(new Date(auction.start_time), 'MMM dd, yyyy HH:mm')}
                  </span>
                </div>
                
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Ends:</span>
                  <span className="ml-2 text-gray-900 dark:text-white">
                    {format(new Date(auction.end_time), 'MMM dd, yyyy HH:mm')}
                  </span>
                </div>
                
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Starting Price:</span>
                  <span className="ml-2 text-gray-900 dark:text-white">
                    {auction.currency} {auction.starting_price.toFixed(2)}
                  </span>
                </div>
                
                {auction.reserve_price && (
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Reserve Price:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">
                      {auction.currency} {auction.reserve_price.toFixed(2)}
                    </span>
                  </div>
                )}
                
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Total Bids:</span>
                  <span className="ml-2 text-gray-900 dark:text-white">
                    {auction.bid_count || 0}
                  </span>
                </div>
                
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Watchers:</span>
                  <span className="ml-2 text-gray-900 dark:text-white">
                    {auction.watch_count || 0}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AuctionDetailPage