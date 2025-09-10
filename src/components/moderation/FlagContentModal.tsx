import React, { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import apiService from '../../services/api'

interface FlagContentModalProps {
  isOpen: boolean
  onClose: () => void
  contentType: 'review' | 'listing' | 'message'
  contentId: number
  contentTitle?: string
}

const FlagContentModal: React.FC<FlagContentModalProps> = ({
  isOpen,
  onClose,
  contentType,
  contentId,
  contentTitle = 'this content'
}) => {
  const [reason, setReason] = useState('')
  const [customReason, setCustomReason] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const flagMutation = useMutation({
    mutationFn: (data: { reason: string }) => 
      apiService.flagContent(contentType, contentId, data.reason),
    onSuccess: () => {
      onClose()
      setReason('')
      setCustomReason('')
      // Show success toast
      alert('Content has been flagged successfully. Our moderation team will review it.')
    },
    onError: (error) => {
      console.error('Failed to flag content:', error)
      alert('Failed to flag content. Please try again.')
    },
  })

  const predefinedReasons = {
    review: [
      'Inappropriate language',
      'Spam or fake review',
      'Personal attack',
      'Off-topic content',
      'Misleading information',
      'Harassment',
    ],
    listing: [
      'Fraudulent item',
      'Inappropriate images',
      'Misleading description',
      'Price manipulation',
      'Prohibited item',
      'Spam listing',
    ],
    message: [
      'Harassment',
      'Spam',
      'Inappropriate content',
      'Threats',
      'Scam attempt',
      'Off-topic',
    ]
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!reason && !customReason.trim()) {
      alert('Please select a reason or provide a custom reason.')
      return
    }

    const finalReason = reason === 'custom' ? customReason : reason
    setIsSubmitting(true)
    
    flagMutation.mutate({ reason: finalReason })
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Flag Content
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <span className="text-2xl">×</span>
          </button>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
          You are about to flag {contentTitle}. Please select a reason:
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Reason for flagging:
            </label>
            <div className="space-y-2">
              {predefinedReasons[contentType].map((reasonOption) => (
                <label key={reasonOption} className="flex items-center">
                  <input
                    type="radio"
                    name="reason"
                    value={reasonOption}
                    checked={reason === reasonOption}
                    onChange={(e) => setReason(e.target.value)}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {reasonOption}
                  </span>
                </label>
              ))}
              <label className="flex items-center">
                <input
                  type="radio"
                  name="reason"
                  value="custom"
                  checked={reason === 'custom'}
                  onChange={(e) => setReason(e.target.value)}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  Other (please specify)
                </span>
              </label>
            </div>
          </div>

          {reason === 'custom' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Custom reason:
              </label>
              <textarea
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="Please provide details about why you're flagging this content..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required
              />
            </div>
          )}

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || flagMutation.isPending}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting || flagMutation.isPending ? 'Flagging...' : 'Flag Content'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default FlagContentModal