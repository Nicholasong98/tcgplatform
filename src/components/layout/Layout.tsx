import React from 'react'
import { useAuthStore } from '../../stores/authStore'
import { useNotificationStore } from '../../stores/notificationStore'
import Navigation from './Navigation'
import NotificationToast from '../notifications/NotificationToast'

interface LayoutProps {
  children: React.ReactNode
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user } = useAuthStore()
  const { notifications } = useNotificationStore()

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>

      {/* Notification Toasts */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {notifications.slice(0, 5).map((notification) => (
          <NotificationToast 
            key={notification.id} 
            notification={notification} 
          />
        ))}
      </div>
    </div>
  )
}

export default Layout