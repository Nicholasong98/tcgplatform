import React from 'react'
import { useQuery } from '@tanstack/react-query'
import apiService from '../../services/api'

interface ContentDetailModalProps {
  isOpen: boolean
  onClose: () => void
  contentType: 'review' | 'listing' | 'message'
  contentId: number
  onModerate?: (action: string, reason?: string) => void
}

const ContentDetailModal: React.FC<ContentDetailModalProps> = ({
  isOpen,
  onClose,
  contentType,
  contentId,
  onModerate
}) => {
  // Fetch detailed content based on type
  const { data: contentDetail, isLoading } = useQuery({
    queryKey: ['content-detail', contentType, contentId],
    queryFn: async (): Promise<any> => {
      switch (contentType) {
        case 'review':
          return apiService.getUserReviews(contentId)
        case 'listing':
          return apiService.getListings()
        default:
          return null
      }
    },
    enabled: isOpen && !!contentId,
  })

  const handleModeration = (action: string) => {
    let reason = ''
    if (action === 'reject' || action === 'remove') {
      reason = window.prompt('Please provide a reason for this action:') || ''
      if (!reason) return
    }

    if (onModerate) {
      onModerate(action, reason)
    }
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-4xl mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            Content Details - {contentType.charAt(0).toUpperCase() + contentType.slice(1)}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <span className="text-2xl">×</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600 dark:text-gray-400">Loading content details...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Content Information */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Content Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Content ID:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">{contentId}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Type:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">{contentType}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Created:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">
                      {new Date().toLocaleDateString()} {/* This would come from actual content data */}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Author:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">User #{contentId}</span>
                  </div>
                </div>
              </div>

              {/* Content Preview */}
              <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Content Preview</h4>
                
                {contentType === 'review' && (
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-yellow-400">★★★★☆</span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">4/5 stars</span>
                    </div>
                    <h5 className="font-medium text-gray-900 dark:text-white">
                      Great transaction, fast shipping!
                    </h5>
                    <p className="text-gray-700 dark:text-gray-300">
                      The seller was very responsive and the card arrived exactly as described. 
                      Packaging was excellent and shipping was faster than expected. 
                      Would definitely buy from this seller again.
                    </p>
                  </div>
                )}

                {contentType === 'listing' && (
                  <div className="space-y-3">
                    <h5 className="font-medium text-gray-900 dark:text-white">
                      Black Lotus - Alpha - Near Mint
                    </h5>
                    <div className="flex items-center space-x-4 text-sm">
                      <span className="bg-green-100 text-green-800 px-2 py-1 rounded">$15,000</span>
                      <span className="text-gray-600 dark:text-gray-400">Condition: Near Mint</span>
                      <span className="text-gray-600 dark:text-gray-400">Quantity: 1</span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300">
                      Rare Alpha Black Lotus in excellent condition. No visible wear, 
                      stored in protective sleeve since acquisition. Authenticated by PSA.
                    </p>
                  </div>
                )}

                {contentType === 'message' && (
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                      <span>From: User#{contentId}</span>
                      <span>•</span>
                      <span>To: User#123</span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300">
                      Hi! I'm interested in your Black Lotus listing. 
                      Would you consider $14,000 for it?
                    </p>
                  </div>
                )}
              </div>

              {/* Flagging Information */}
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <h4 className="font-semibold text-red-900 dark:text-red-300 mb-3">
                  Flagging Information
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-red-700 dark:text-red-400">Total Flags:</span>
                    <span className="font-medium text-red-900 dark:text-red-300">3</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-red-700 dark:text-red-400">Most Common Reason:</span>
                    <span className="font-medium text-red-900 dark:text-red-300">Inappropriate language</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-red-700 dark:text-red-400">First Flagged:</span>
                    <span className="font-medium text-red-900 dark:text-red-300">2 hours ago</span>
                  </div>
                </div>
                
                <div className="mt-3 pt-3 border-t border-red-200 dark:border-red-800">
                  <h5 className="font-medium text-red-900 dark:text-red-300 mb-2">Flag Reasons:</h5>
                  <ul className="space-y-1 text-sm text-red-700 dark:text-red-400">
                    <li>• Inappropriate language (2 reports)</li>
                    <li>• Spam or fake content (1 report)</li>
                  </ul>
                </div>
              </div>

              {/* User History */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">User History</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Account Age:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">6 months</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Previous Violations:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">0</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Total Transactions:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">15</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">User Rating:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">4.8/5</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        {onModerate && (
          <div className="flex justify-end space-x-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
            <button
              onClick={() => handleModeration('approve')}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              Approve
            </button>
            <button
              onClick={() => handleModeration('reject')}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
            >
              Reject
            </button>
            <button
              onClick={() => handleModeration('remove')}
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
            >
              Remove
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default ContentDetailModal