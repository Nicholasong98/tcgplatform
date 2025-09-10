import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiService from '../../services/api'
import useRoleAccess from '../../hooks/useRoleAccess'
import ContentDetailModal from '../../components/moderation/ContentDetailModal'

interface FlaggedContent {
  id: number
  content_type: 'review' | 'listing' | 'message'
  content_id: number
  flag_reason: string
  flag_count: number
  flagged_by: string[]
  status: 'pending' | 'approved' | 'rejected' | 'removed'
  created_at: string
  updated_at: string
  content_data: {
    title?: string
    description?: string
    rating?: number
    author: {
      id: number
      username: string
    }
  }
}

const ContentModerationPage: React.FC = () => {
  const queryClient = useQueryClient()
  const { hasPermission } = useRoleAccess()
  const [activeTab, setActiveTab] = useState<'reviews' | 'listings' | 'flagged'>('flagged')
  const [detailModal, setDetailModal] = useState<{
    isOpen: boolean
    contentType: 'review' | 'listing' | 'message'
    contentId: number
  }>({ isOpen: false, contentType: 'review', contentId: 0 })
  const [filters, setFilters] = useState({
    page: 1,
    per_page: 20,
    status: '',
    content_type: '',
    sort_by: 'created_at',
    sort_order: 'desc'
  })

  // Fetch flagged content
  const { data: flaggedData, isLoading: flaggedLoading } = useQuery({
    queryKey: ['flagged-content', filters],
    queryFn: () => apiService.getFlaggedContent(filters),
    enabled: hasPermission('moderate_content') && activeTab === 'flagged',
  })

  // Fetch reviews for moderation
  const { data: reviewsData, isLoading: reviewsLoading } = useQuery({
    queryKey: ['moderation-reviews', filters],
    queryFn: () => apiService.getReviewsForModeration(filters),
    enabled: hasPermission('moderate_content') && activeTab === 'reviews',
  })

  // Fetch listings for moderation
  const { data: listingsData, isLoading: listingsLoading } = useQuery({
    queryKey: ['moderation-listings', filters],
    queryFn: () => apiService.getListingsForModeration(filters),
    enabled: hasPermission('moderate_content') && activeTab === 'listings',
  })

  // Moderation action mutation
  const moderationMutation = useMutation({
    mutationFn: ({ id, action, reason, contentType }: { 
      id: number; 
      action: string; 
      reason?: string;
      contentType: string;
    }) => apiService.moderateContent(id, action, reason, contentType),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flagged-content'] })
      queryClient.invalidateQueries({ queryKey: ['moderation-reviews'] })
      queryClient.invalidateQueries({ queryKey: ['moderation-listings'] })
    },
  })

  const handleModeration = (id: number, action: string, contentType: string) => {
    let reason = ''
    if (action === 'reject' || action === 'remove') {
      reason = window.prompt('Please provide a reason for this action:') || ''
      if (!reason) return
    }

    const confirmMessage = action === 'remove' 
      ? 'Are you sure you want to remove this content? This action cannot be undone.'
      : `Are you sure you want to ${action} this content?`

    if (window.confirm(confirmMessage)) {
      moderationMutation.mutate({ id, action, reason, contentType })
    }
  }

  const getStatusBadge = (status: string) => {
    const config = {
      pending: { color: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
      approved: { color: 'bg-green-100 text-green-800', label: 'Approved' },
      rejected: { color: 'bg-red-100 text-red-800', label: 'Rejected' },
      removed: { color: 'bg-gray-100 text-gray-800', label: 'Removed' },
    }
    const { color, label } = config[status as keyof typeof config] || config.pending
    return (
      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${color}`}>
        {label}
      </span>
    )
  }

  const getContentTypeBadge = (type: string) => {
    const config = {
      review: { color: 'bg-blue-100 text-blue-800', label: 'Review' },
      listing: { color: 'bg-purple-100 text-purple-800', label: 'Listing' },
      message: { color: 'bg-gray-100 text-gray-800', label: 'Message' },
    }
    const { color, label } = config[type as keyof typeof config] || config.review
    return (
      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${color}`}>
        {label}
      </span>
    )
  }

  if (!hasPermission('moderate_content')) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Access Denied</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          You don't have permission to moderate content.
        </p>
      </div>
    )
  }

  const currentData = activeTab === 'flagged' ? flaggedData : 
                     activeTab === 'reviews' ? reviewsData : listingsData
  const isLoading = activeTab === 'flagged' ? flaggedLoading :
                   activeTab === 'reviews' ? reviewsLoading : listingsLoading

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Content Moderation
        </h1>
        <div className="flex space-x-2">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
            Export Report
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'flagged', label: 'Flagged Content', count: flaggedData?.pagination?.total || 0 },
            { key: 'reviews', label: 'Reviews', count: reviewsData?.pagination?.total || 0 },
            { key: 'listings', label: 'Listings', count: listingsData?.pagination?.total || 0 },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className="ml-2 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-300 py-0.5 px-2 rounded-full text-xs">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value, page: 1 }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="removed">Removed</option>
            </select>
          </div>

          {activeTab === 'flagged' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Content Type
              </label>
              <select
                value={filters.content_type}
                onChange={(e) => setFilters(prev => ({ ...prev, content_type: e.target.value, page: 1 }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="">All Types</option>
                <option value="review">Reviews</option>
                <option value="listing">Listings</option>
                <option value="message">Messages</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Sort By
            </label>
            <select
              value={`${filters.sort_by}-${filters.sort_order}`}
              onChange={(e) => {
                const [sort_by, sort_order] = e.target.value.split('-')
                setFilters(prev => ({ ...prev, sort_by, sort_order, page: 1 }))
              }}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="created_at-desc">Newest First</option>
              <option value="created_at-asc">Oldest First</option>
              <option value="flag_count-desc">Most Flagged</option>
              <option value="updated_at-desc">Recently Updated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content List */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600 dark:text-gray-400">Loading content...</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {currentData?.data?.map((item: any) => (
              <div key={item.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      {activeTab === 'flagged' && getContentTypeBadge(item.content_type)}
                      {getStatusBadge(item.status)}
                      {activeTab === 'flagged' && item.flag_count > 0 && (
                        <span className="bg-red-100 text-red-800 px-2 py-1 text-xs rounded-full">
                          {item.flag_count} flags
                        </span>
                      )}
                    </div>
                    
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                      {item.content_data?.title || item.title || 'Untitled Content'}
                    </h3>
                    
                    <p className="text-gray-600 dark:text-gray-400 mb-3 line-clamp-3">
                      {item.content_data?.description || item.description || item.content}
                    </p>
                    
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 space-x-4">
                      <span>
                        By: {item.content_data?.author?.username || item.author?.username || 'Unknown'}
                      </span>
                      <span>
                        Created: {new Date(item.created_at).toLocaleDateString()}
                      </span>
                      {activeTab === 'flagged' && item.flag_reason && (
                        <span className="text-red-600">
                          Reason: {item.flag_reason}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex space-x-2 ml-4">
                    {item.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleModeration(item.id, 'approve', activeTab === 'flagged' ? item.content_type : activeTab.slice(0, -1))}
                          className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleModeration(item.id, 'reject', activeTab === 'flagged' ? item.content_type : activeTab.slice(0, -1))}
                          className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    
                    {item.status !== 'removed' && (
                      <button
                        onClick={() => handleModeration(item.id, 'remove', activeTab === 'flagged' ? item.content_type : activeTab.slice(0, -1))}
                        className="px-3 py-1 bg-gray-600 text-white text-sm rounded hover:bg-gray-700"
                      >
                        Remove
                      </button>
                    )}
                    
                    <button 
                      onClick={() => setDetailModal({
                        isOpen: true,
                        contentType: activeTab === 'flagged' ? item.content_type : activeTab.slice(0, -1) as 'review' | 'listing',
                        contentId: item.id
                      })}
                      className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
            
            {currentData?.data?.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">
                  No content found for moderation.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Pagination */}
        {currentData?.pagination && currentData.pagination.pages > 1 && (
          <div className="bg-white dark:bg-gray-800 px-4 py-3 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700 dark:text-gray-300">
                Showing {((currentData.pagination.page - 1) * currentData.pagination.per_page) + 1} to{' '}
                {Math.min(currentData.pagination.page * currentData.pagination.per_page, currentData.pagination.total)} of{' '}
                {currentData.pagination.total} items
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setFilters(prev => ({ ...prev, page: prev.page - 1 }))}
                  disabled={currentData.pagination.page === 1}
                  className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="px-3 py-1 text-sm bg-blue-600 text-white rounded">
                  {currentData.pagination.page} of {currentData.pagination.pages}
                </span>
                <button
                  onClick={() => setFilters(prev => ({ ...prev, page: prev.page + 1 }))}
                  disabled={currentData.pagination.page === currentData.pagination.pages}
                  className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Content Detail Modal */}
      <ContentDetailModal
        isOpen={detailModal.isOpen}
        onClose={() => setDetailModal(prev => ({ ...prev, isOpen: false }))}
        contentType={detailModal.contentType}
        contentId={detailModal.contentId}
        onModerate={(action, reason) => {
          handleModeration(detailModal.contentId, action, detailModal.contentType)
        }}
      />
    </div>
  )
}

export default ContentModerationPage