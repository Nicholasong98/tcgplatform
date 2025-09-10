import { create } from 'zustand'
import { NotificationState, Notification as AppNotification } from '../types'
import socketService from '../services/socket'
import apiService from '../services/api'

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isConnected: false,

  addNotification: (notification: AppNotification) => {
    const state = get()
    const exists = state.notifications.find(n => n.id === notification.id)
    
    if (!exists) {
      set({
        notifications: [notification, ...state.notifications],
        unreadCount: notification.is_read ? state.unreadCount : state.unreadCount + 1,
      })
    }
  },

  markAsRead: async (id: number) => {
    try {
      await apiService.markNotificationRead(id)
      const state = get()
      const notification = state.notifications.find(n => n.id === id)
      
      if (notification && !notification.is_read) {
        set({
          notifications: state.notifications.map(n =>
            n.id === id ? { ...n, is_read: true } : n
          ),
          unreadCount: Math.max(0, state.unreadCount - 1),
        })
      }
    } catch (error) {
      console.error('Failed to mark notification as read:', error)
    }
  },

  markAllAsRead: async () => {
    try {
      await apiService.markAllNotificationsRead()
      const state = get()
      
      set({
        notifications: state.notifications.map(n => ({ ...n, is_read: true })),
        unreadCount: 0,
      })
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error)
    }
  },

  removeNotification: async (id: number) => {
    try {
      await apiService.deleteNotification(id)
      const state = get()
      const notification = state.notifications.find(n => n.id === id)
      
      set({
        notifications: state.notifications.filter(n => n.id !== id),
        unreadCount: notification && !notification.is_read ? 
          Math.max(0, state.unreadCount - 1) : state.unreadCount,
      })
    } catch (error) {
      console.error('Failed to remove notification:', error)
    }
  },

  clearAll: async () => {
    try {
      await apiService.clearAllNotifications()
      set({
        notifications: [],
        unreadCount: 0,
      })
    } catch (error) {
      console.error('Failed to clear all notifications:', error)
    }
  },
}))

// Initialize socket listeners
export const initializeNotificationListeners = () => {
  const { addNotification } = useNotificationStore.getState()

  socketService.onNotification((notification: AppNotification) => {
    addNotification(notification)
    
    // Show browser notification if permission granted
    if (Notification.permission === 'granted') {
      new window.Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.ico',
      })
    }
  })

  socketService.onBroadcastNotification((notification: any) => {
    addNotification({
      ...notification,
      id: Date.now(), // Temporary ID for broadcast notifications
      user_id: 0,
      is_read: false,
    })
  })
}