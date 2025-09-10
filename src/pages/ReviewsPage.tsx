import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '../stores/authStore'
import apiService from '../services/api'
import ReviewCard from '../components/reviews/ReviewCard'
import RatingSummary from '../components/reviews/RatingSummary'
import ReviewForm from '../components/reviews/ReviewForm'
import { UserReview } from '../types'

const ReviewsPage: React.FC = () => {
  const { user } = useAuthStore()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<'received' | 'given'>('received')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [filters, setFilters] = useState({
    page: 1,
    per_page: 10,
    rating: '',
    transaction_type: '',
  })

  // Fetch user's received reviews (reviews about them)
  const { data: receivedReviewsData, isLoading: receivedLoading } = useQuery({
    queryKey: ['user-reviews', user?.id, filters],
    queryFn: () => user ? apiService.getUserReviews(user.id, filters) : null,
    enabled: !!user?.id && activeTab === 'received',
  })

  // Fetch user's given reviews (reviews they wrote)
  const { data: givenReviewsData, isLoading: givenLoading } = useQuery({
    queryKey: ['my-reviews', filters],
    queryFn: () => apiService.getMyReviews(),
    enabled: activeTab === 'given',
  })

  // Flag review mutation
  const flagReviewMutation = useMutation({
    mutationFn: ({ reviewId, reason }: { reviewId: number; reason: string }) =>
      apiService.flagReview(reviewId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-reviews'] })
      queryClient.invalidateQueries({ queryKey: ['my-reviews'] })
    },
  })

  const handleFlagReview = (reviewId: number, reason: string) => {
    flagReviewMutation.mutate({ reviewId, reason })
  }

  const receivedReviews = receivedReviewsData?.reviews || []
  const givenReviews = givenReviewsData?.data || []
  const ratingSummary = receivedReviewsData?.rating_summary

  const isLoading = activeTab === 'received' ? receivedLoading : givenLoading
  const reviews = activeTab === 'received' ? receivedReviews : givenReviews

  const ReviewStats = () => (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
        <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
          {receivedReviews.length}
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Reviews Received
        </div>
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
        <div className="text-2xl font-bold text-green-600 dark:text-green-400">
          {givenReviews.length}
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Reviews Given
        </div>
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
        <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
          {ratingSummary?.average_rating?.toFixed(1) || 'N/A'}
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Average Rating
        </div>
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
        <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
          {ratingSummary?.trust_score?.toFixed(1) || 'N/A'}
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Trust Score
        </div>
      </div>
    </div>
  )

  const FilterControls = () => (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Rating Filter
          </label>
          <select
            value={filters.rating}
            onChange={(e) => setFilters(prev => ({ ...prev, rating: e.target.value, page: 1 }))}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Transaction Type
          </label>
          <select
            value={filters.transaction_type}
            onChange={(e) => setFilters(prev => ({ ...prev, transaction_type: e.target.value, page: 1 }))}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="">All Types</option>
            <option value="buyer">As Buyer</option>
            <option value="seller">As Seller</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            onClick={() => setFilters({ page: 1, per_page: 10, rating: '', transaction_type: '' })}
            className="w-full px-4 py-2 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            Clear Filters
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
              Reviews & Ratings ⭐
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Manage your reputation and view feedback from other traders
            </p>
          </div>
          
          <button
            onClick={() => setShowCreateForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            + Write Review
          </button>
        </div>
      </div>

      {/* Statistics */}
      <ReviewStats />

      {/* Rating Summary for Received Reviews */}
      {activeTab === 'received' && ratingSummary && (
        <RatingSummary rating={ratingSummary} showDetailed={true} />
      )}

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
              Reviews About Me ({receivedReviews.length})
            </button>
            <button
              onClick={() => setActiveTab('given')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'given'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              Reviews I've Written ({givenReviews.length})
            </button>
          </nav>
        </div>

        {/* Filters */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <FilterControls />
        </div>

        {/* Reviews List */}
        <div className="p-6">
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse bg-gray-200 dark:bg-gray-700 h-32 rounded-lg"></div>
              ))}
            </div>
          ) : reviews.length > 0 ? (
            <div className="space-y-6">
              {reviews.map((review: UserReview) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  showReviewer={activeTab === 'received'}
                  showReviewedUser={activeTab === 'given'}
                  onFlag={activeTab === 'received' ? handleFlagReview : undefined}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">
                {activeTab === 'received' ? '📝' : '✍️'}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {activeTab === 'received' ? 'No reviews yet' : 'You haven\'t written any reviews'}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {activeTab === 'received'
                  ? 'Complete some transactions to start receiving reviews from other traders.'
                  : 'Leave reviews for traders you\'ve completed transactions with to help build the community.'
                }
              </p>
              {activeTab === 'given' && (
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Write Your First Review
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Create Review Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Write a Review
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                For testing purposes, you can write a review. In a real implementation, 
                this would be tied to specific transactions.
              </p>
              
              <ReviewForm
                reviewedUserId={2} // Placeholder - would be dynamic in real implementation
                transactionType="buyer"
                onSuccess={() => setShowCreateForm(false)}
                onCancel={() => setShowCreateForm(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ReviewsPage