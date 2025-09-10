import React from 'react'
import { UserReview } from '../../types'

interface ReviewCardProps {
  review: UserReview
  showReviewedUser?: boolean
  showReviewer?: boolean
  onFlag?: (reviewId: number, reason: string) => void
}

const ReviewCard: React.FC<ReviewCardProps> = ({ 
  review, 
  showReviewedUser = false, 
  showReviewer = true,
  onFlag 
}) => {
  const [showFlagForm, setShowFlagForm] = React.useState(false)
  const [flagReason, setFlagReason] = React.useState('')

  const handleFlag = () => {
    if (flagReason.trim() && onFlag) {
      onFlag(review.id, flagReason)
      setShowFlagForm(false)
      setFlagReason('')
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={`text-sm ${
              star <= rating ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'
            }`}
          >
            ⭐
          </span>
        ))}
        <span className="ml-1 text-sm text-gray-600 dark:text-gray-400">
          {rating}/5
        </span>
      </div>
    )
  }

  const getTransactionTypeBadge = (type: string) => {
    const config = {
      buyer: { color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300', label: 'Buyer' },
      seller: { color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300', label: 'Seller' },
    }
    
    const { color, label } = config[type as keyof typeof config] || config.buyer
    
    return (
      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${color}`}>
        {label}
      </span>
    )
  }

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow border ${
      review.is_flagged ? 'border-red-300 dark:border-red-700' : 'border-gray-200 dark:border-gray-700'
    } p-6`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          {/* User Info */}
          <div className="flex-1">
            {showReviewer && review.reviewer && (
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                  {review.reviewer.username[0].toUpperCase()}
                </div>
                <span className="font-medium text-gray-900 dark:text-white">
                  {review.reviewer.username}
                </span>
              </div>
            )}
            
            {showReviewedUser && (
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Reviewed User ID: {review.reviewed_user_id}
              </p>
            )}
          </div>
          
          {/* Transaction Type Badge */}
          <div className="flex items-center space-x-2">
            {getTransactionTypeBadge(review.transaction_type)}
            {review.is_verified && (
              <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                ✓ Verified
              </span>
            )}
            {review.is_flagged && (
              <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300">
                ⚠️ Flagged
              </span>
            )}
          </div>
        </div>
        
        {/* Actions */}
        <div className="flex items-center space-x-2">
          <span className="text-xs text-gray-500 dark:text-gray-500">
            {formatDate(review.created_at)}
          </span>
          
          {!review.is_flagged && onFlag && (
            <button
              onClick={() => setShowFlagForm(true)}
              className="text-xs text-gray-400 hover:text-red-600 dark:hover:text-red-400"
              title="Flag review"
            >
              🚩
            </button>
          )}
        </div>
      </div>

      {/* Rating */}
      <div className="mb-3">
        {renderStars(review.rating)}
      </div>

      {/* Title */}
      {review.title && (
        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          {review.title}
        </h4>
      )}

      {/* Comment */}
      {review.comment && (
        <p className="text-gray-700 dark:text-gray-300 mb-3 leading-relaxed">
          {review.comment}
        </p>
      )}

      {/* Transaction ID */}
      {review.transaction_id && (
        <p className="text-xs text-gray-500 dark:text-gray-500">
          Transaction #{review.transaction_id}
        </p>
      )}

      {/* Flag Form */}
      {showFlagForm && (
        <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-md">
          <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
            Report this review
          </h5>
          <textarea
            value={flagReason}
            onChange={(e) => setFlagReason(e.target.value)}
            placeholder="Please explain why this review should be flagged..."
            rows={2}
            className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
          <div className="flex space-x-2 mt-2">
            <button
              onClick={handleFlag}
              disabled={!flagReason.trim()}
              className="px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
            >
              Submit Report
            </button>
            <button
              onClick={() => {
                setShowFlagForm(false)
                setFlagReason('')
              }}
              className="px-3 py-1 text-xs bg-gray-600 text-white rounded hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default ReviewCard