import React, { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import apiService from '../../services/api'
import { CreateReviewForm } from '../../types'

interface ReviewFormProps {
  reviewedUserId: number
  transactionId?: number
  transactionType: 'buyer' | 'seller'
  onSuccess?: () => void
  onCancel?: () => void
}

const ReviewForm: React.FC<ReviewFormProps> = ({
  reviewedUserId,
  transactionId,
  transactionType,
  onSuccess,
  onCancel,
}) => {
  const queryClient = useQueryClient()
  const [formData, setFormData] = useState<CreateReviewForm>({
    reviewed_user_id: reviewedUserId,
    rating: 5,
    title: '',
    comment: '',
    transaction_type: transactionType,
    transaction_id: transactionId,
  })
  const [hoveredRating, setHoveredRating] = useState<number | null>(null)

  const createReviewMutation = useMutation({
    mutationFn: (data: CreateReviewForm) => apiService.createReview(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-reviews'] })
      queryClient.invalidateQueries({ queryKey: ['my-reviews'] })
      onSuccess?.()
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    createReviewMutation.mutate(formData)
  }

  const handleRatingClick = (rating: number) => {
    setFormData(prev => ({ ...prev, rating }))
  }

  const StarRating = () => (
    <div className="flex items-center space-x-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => handleRatingClick(star)}
          onMouseEnter={() => setHoveredRating(star)}
          onMouseLeave={() => setHoveredRating(null)}
          className="focus:outline-none"
        >
          <span
            className={`text-2xl transition-colors ${
              star <= (hoveredRating || formData.rating)
                ? 'text-yellow-400'
                : 'text-gray-300 dark:text-gray-600'
            }`}
          >
            ⭐
          </span>
        </button>
      ))}
      <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
        {formData.rating} star{formData.rating !== 1 ? 's' : ''}
      </span>
    </div>
  )

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Leave a Review
      </h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Rating */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Rating
          </label>
          <StarRating />
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Review Title (Optional)
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            placeholder="Brief summary of your experience"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>

        {/* Comment */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Review Comment (Optional)
          </label>
          <textarea
            value={formData.comment}
            onChange={(e) => setFormData(prev => ({ ...prev, comment: e.target.value }))}
            placeholder="Share details about your experience..."
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>

        {/* Transaction Type Info */}
        <div className="p-3 bg-blue-50 dark:bg-blue-900/50 border border-blue-200 dark:border-blue-800 rounded-md">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            💡 You're reviewing this user as a {transactionType}.
            {transactionId && ' This review will be marked as verified.'}
          </p>
        </div>

        {/* Error Message */}
        {createReviewMutation.isError && (
          <div className="p-3 bg-red-50 dark:bg-red-900/50 border border-red-200 dark:border-red-800 rounded-md">
            <p className="text-sm text-red-800 dark:text-red-200">
              {(createReviewMutation.error as any)?.response?.data?.error || 'Failed to submit review'}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-3 pt-4">
          <button
            type="submit"
            disabled={createReviewMutation.isPending}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {createReviewMutation.isPending ? 'Submitting...' : 'Submit Review'}
          </button>
          
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  )
}

export default ReviewForm