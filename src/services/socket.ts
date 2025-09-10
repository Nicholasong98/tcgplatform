import { io, Socket } from 'socket.io-client'
import { Notification as AppNotification, SocketEvents, Listing, Offer, UserReview } from '../types'

class SocketService {
  private socket: Socket | null = null
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 1000

  connect(token: string): void {
    if (this.socket?.connected) {
      return
    }

    this.socket = io(process.env.REACT_APP_WS_URL || 'http://localhost:5000', {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: this.reconnectDelay,
    })

    this.setupEventHandlers()
  }

  private setupEventHandlers(): void {
    if (!this.socket) return

    this.socket.on('connect', () => {
      console.log('✅ Connected to server')
      this.reconnectAttempts = 0
    })

    this.socket.on('disconnect', (reason: string) => {
      console.log('❌ Disconnected from server:', reason)
    })

    this.socket.on('connect_error', (error: Error) => {
      console.error('🔴 Connection error:', error)
      this.reconnectAttempts++
      
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('Max reconnection attempts reached')
        this.disconnect()
      }
    })

    this.socket.on('reconnect', (attemptNumber: number) => {
      console.log(`🔄 Reconnected after ${attemptNumber} attempts`)
      this.reconnectAttempts = 0
    })
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect()
      this.socket = null
    }
  }

  // Event listeners with proper types
  onNotification(callback: (notification: AppNotification) => void): void {
    this.socket?.on('notification', callback)
  }

  onOfferUpdate(callback: (offer: Offer) => void): void {
    this.socket?.on('offer_update', callback)
  }

  onListingUpdate(callback: (listing: Listing) => void): void {
    this.socket?.on('listing_update', callback)
  }

  onPaymentUpdate(callback: (payment: any) => void): void {
    this.socket?.on('payment_update', callback)
  }

  onReviewUpdate(callback: (review: UserReview) => void): void {
    this.socket?.on('review_update', callback)
  }

  onBroadcastNotification(callback: (notification: AppNotification) => void): void {
    this.socket?.on('broadcast_notification', callback)
  }

  // Room management
  joinRoom(room: string): void {
    this.socket?.emit('join_room', { room })
  }

  leaveRoom(room: string): void {
    this.socket?.emit('leave_room', { room })
  }

  // Connection status
  isConnected(): boolean {
    return this.socket?.connected || false
  }

  // Remove all listeners
  removeAllListeners(): void {
    this.socket?.removeAllListeners()
  }

  // Remove specific listeners
  removeListener(event: string): void {
    this.socket?.off(event)
  }
}

export const socketService = new SocketService()
export default socketService