import React from 'react'
import { UserRating } from '../../types'

interface RatingSummaryProps {
  rating: UserRating
  showDetailed?: boolean
}

const RatingSummary: React.FC<RatingSummaryProps> = ({ rating, showDetailed = false }) => {
  const renderStars = (avgRating: number) => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={`text-lg ${
              star <= Math.round(avgRating) ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'
            }`}
          >
            ⭐
          </span>
        ))}
        <span className="ml-2 text-lg font-semibold text-gray-900 dark:text-white">
          {avgRating.toFixed(1)}
        </span>
      </div>
    )
  }

  const renderRatingDistribution = () => {
    const distribution = rating.rating_distribution
    const total = rating.total_reviews
    
    return (
      <div className="space-y-2">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = distribution[star.toString() as keyof typeof distribution] || 0
          const percentage = total > 0 ? (count / total) * 100 : 0
          
          return (
            <div key={star} className="flex items-center space-x-2">
              <span className="text-sm w-6 text-gray-600 dark:text-gray-400">
                {star}⭐
              </span>
              <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-yellow-400 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="text-sm w-8 text-gray-600 dark:text-gray-400">
                {count}
              </span>
            </div>
          )
        })}
      </div>
    )
  }

  const getTrustScoreColor = (score: number) => {
    if (score >= 4.5) return 'text-green-600 dark:text-green-400'
    if (score >= 3.5) return 'text-yellow-600 dark:text-yellow-400'
    if (score >= 2.5) return 'text-orange-600 dark:text-orange-400'
    return 'text-red-600 dark:text-red-400'
  }

  const getTrustScoreLabel = (score: number) => {
    if (score >= 4.5) return 'Excellent'
    if (score >= 3.5) return 'Good'
    if (score >= 2.5) return 'Fair'
    return 'Poor'
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        User Rating Summary
      </h3>
      
      {/* Overall Rating */}
      <div className="text-center mb-6">
        {renderStars(rating.average_rating)}
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Based on {rating.total_reviews} review{rating.total_reviews !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {rating.seller_rating.toFixed(1)}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            Seller Rating
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-500">
            ({rating.seller_review_count} reviews)
          </div>
        </div>
        
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {rating.buyer_rating.toFixed(1)}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            Buyer Rating
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-500">
            ({rating.buyer_review_count} reviews)
          </div>
        </div>
        
        <div className="text-center">
          <div className={`text-2xl font-bold ${getTrustScoreColor(rating.trust_score)}`}>
            {rating.trust_score.toFixed(1)}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            Trust Score
          </div>
          <div className={`text-xs ${getTrustScoreColor(rating.trust_score)}`}>
            {getTrustScoreLabel(rating.trust_score)}
          </div>
        </div>
        
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            {rating.total_reviews}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            Total Reviews
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-500">
            All time
          </div>
        </div>
      </div>

      {/* Detailed Distribution */}
      {showDetailed && rating.total_reviews > 0 && (
        <div>
          <h4 className="text-md font-medium text-gray-900 dark:text-white mb-3">
            Rating Distribution
          </h4>
          {renderRatingDistribution()}
        </div>
      )}

      {/* Last Updated */}
      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <p className="text-xs text-gray-500 dark:text-gray-500">
          Last updated: {new Date(rating.last_updated).toLocaleDateString()}
        </p>
      </div>
    </div>
  )
}

export default RatingSummary