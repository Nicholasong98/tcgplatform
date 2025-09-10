import React, { useEffect, useState } from 'react'
import { useNotificationStore } from '../../stores/notificationStore'
import { Notification as AppNotification } from '../../types'

const NotificationManager: React.FC = () => {
  const { notifications, markAsRead, removeNotification } = useNotificationStore()
  const [visibleNotifications, setVisibleNotifications] = useState<AppNotification[]>([])

  useEffect(() => {
    // Show only unread notifications from the last 10 seconds
    const recentNotifications = notifications
      .filter(n => !n.is_read)
      .filter(n => {
        const notificationTime = new Date(n.created_at).getTime()
        const now = Date.now()
        return (now - notificationTime) < 10000 // 10 seconds
      })
      .slice(0, 3) // Show max 3 at a time
    
    setVisibleNotifications(recentNotifications)
  }, [notifications])

  const handleDismiss = (notification: AppNotification) => {
    markAsRead(notification.id)
    setVisibleNotifications(prev => prev.filter(n => n.id !== notification.id))
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'wishlist_item_available':
        return '❤️'
      case 'new_offer':
        return '💰'
      case 'offer_accepted':
        return '✅'
      case 'offer_rejected':
        return '❌'
      case 'payment_received':
        return '💳'
      case 'review_received':
        return '⭐'
      default:
        return '🔔'
    }
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'wishlist_item_available':
        return 'bg-red-500'
      case 'new_offer':
        return 'bg-blue-500'
      case 'offer_accepted':
        return 'bg-green-500'
      case 'offer_rejected':
        return 'bg-red-500'
      case 'payment_received':
        return 'bg-green-500'
      case 'review_received':
        return 'bg-yellow-500'
      default:
        return 'bg-gray-500'
    }
  }

  if (visibleNotifications.length === 0) {
    return null
  }

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {visibleNotifications.map((notification, index) => (
        <div
          key={`${notification.id}-${index}`}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4 max-w-sm animate-slide-up"
        >
          <div className="flex items-start space-x-3">
            {/* Icon */}
            <div className={`flex-shrink-0 w-8 h-8 ${getNotificationColor(notification.type)} rounded-full flex items-center justify-center`}>
              <span className="text-white text-sm">
                {getNotificationIcon(notification.type)}
              </span>
            </div>
            
            {/* Content */}
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                {notification.title}
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {notification.message}
              </p>
              
              {/* Additional data for wishlist notifications */}
              {notification.type === 'wishlist_item_available' && notification.data && (
                <div className="mt-2 p-2 bg-gray-50 dark:bg-gray-700 rounded text-xs">
                  <p className="text-gray-700 dark:text-gray-300">
                    Price: <span className="font-medium">{notification.data.price} {notification.data.currency}</span>
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    Condition: <span className="font-medium">{notification.data.condition}</span>
                  </p>
                </div>
              )}
              
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-500 dark:text-gray-500">
                  {new Date(notification.created_at).toLocaleTimeString()}
                </span>
                
                <button
                  onClick={() => handleDismiss(notification)}
                  className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  Dismiss
                </button>
              </div>
            </div>
            
            {/* Close button */}
            <button
              onClick={() => handleDismiss(notification)}
              className="flex-shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

export default NotificationManager