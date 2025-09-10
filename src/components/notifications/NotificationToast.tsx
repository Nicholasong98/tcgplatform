import React, { useEffect, useState } from 'react'
import { useNotificationStore } from '../../stores/notificationStore'
import { Notification as AppNotification } from '../../types'

interface NotificationToastProps {
  notification: AppNotification
}

const NotificationToast: React.FC<NotificationToastProps> = ({ notification }) => {
  const { markAsRead, removeNotification } = useNotificationStore()
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    // Auto-dismiss after 5 seconds
    const timer = setTimeout(() => {
      setIsVisible(false)
      setTimeout(() => removeNotification(notification.id), 300)
    }, 5000)

    return () => clearTimeout(timer)
  }, [notification.id, removeNotification])

  const handleDismiss = () => {
    setIsVisible(false)
    markAsRead(notification.id)
    setTimeout(() => removeNotification(notification.id), 300)
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'offer_received':
        return '💰'
      case 'offer_accepted':
        return '✅'
      case 'offer_rejected':
        return '❌'
      case 'wishlist_available':
        return '❤️'
      case 'payment_received':
        return '💳'
      case 'review_prompt':
        return '⭐'
      default:
        return '📢'
    }
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'offer_received':
        return 'bg-blue-500'
      case 'offer_accepted':
        return 'bg-green-500'
      case 'offer_rejected':
        return 'bg-red-500'
      case 'wishlist_available':
        return 'bg-purple-500'
      case 'payment_received':
        return 'bg-yellow-500'
      case 'review_prompt':
        return 'bg-indigo-500'
      default:
        return 'bg-gray-500'
    }
  }

  return (
    <div
      className={`transform transition-all duration-300 ease-in-out ${
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      }`}
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4 max-w-sm">
        <div className="flex items-start space-x-3">
          <div className={`flex-shrink-0 w-8 h-8 rounded-full ${getNotificationColor(notification.type)} flex items-center justify-center text-white text-sm`}>
            {getNotificationIcon(notification.type)}
          </div>
          
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {notification.title}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {notification.message}
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              {new Date(notification.created_at).toLocaleTimeString()}
            </p>
          </div>
          
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <span className="text-lg">×</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default NotificationToast