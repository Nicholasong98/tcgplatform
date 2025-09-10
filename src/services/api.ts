import axios, { AxiosInstance, AxiosResponse } from 'axios'
import { 
  User, 
  Card, 
  Listing, 
  Offer, 
  WishlistItem, 
  UserReview, 
  Notification,
  PaymentIntent,
  SearchFilters,
  PaginatedResponse,
  LoginForm,
  RegisterForm,
  CreateListingForm,
  CreateOfferForm,
  CreateReviewForm
} from '../types'

class ApiService {
  private api: AxiosInstance

  constructor() {
    this.api = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    // Request interceptor for auth
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('auth_token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    })

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('auth_token')
          window.location.href = '/login'
        }
        return Promise.reject(error)
      }
    )
  }

  // Authentication endpoints
  async login(credentials: LoginForm): Promise<{ user: User; access_token: string }> {
    const response = await this.api.post('/auth/login', credentials)
    return response.data
  }

  async register(userData: RegisterForm): Promise<{ user: User; access_token: string }> {
    const response = await this.api.post('/auth/register', userData)
    return response.data
  }

  async getProfile(): Promise<{ user: User }> {
    const response = await this.api.get('/auth/profile')
    return response.data
  }

  async updateProfile(updates: Partial<User>): Promise<{ user: User }> {
    const response = await this.api.put('/auth/profile', updates)
    return response.data
  }

  async changePassword(data: { current_password: string; new_password: string }): Promise<void> {
    await this.api.post('/auth/change-password', data)
  }

  // Card endpoints
  async searchCards(filters: SearchFilters): Promise<PaginatedResponse<Card>> {
    const response = await this.api.get('/cards/search', { params: filters })
    return response.data
  }

  async getCard(id: number): Promise<{ card: Card }> {
    const response = await this.api.get(`/cards/${id}`)
    return response.data
  }

  async getCardPriceHistory(id: number): Promise<{ price_history: any[] }> {
    const response = await this.api.get(`/cards/${id}/price-history`)
    return response.data
  }

  // Trading endpoints
  async getListings(filters?: any): Promise<PaginatedResponse<Listing>> {
    const response = await this.api.get('/trading/listings', { params: filters })
    return response.data
  }

  async createListing(data: CreateListingForm): Promise<{ listing: Listing }> {
    const response = await this.api.post('/trading/listings', data)
    return response.data
  }

  async getListing(id: number): Promise<{ listing: Listing }> {
    const response = await this.api.get(`/trading/listings/${id}`)
    return response.data
  }

  async updateListing(id: number, updates: Partial<CreateListingForm>): Promise<{ listing: Listing }> {
    const response = await this.api.put(`/trading/listings/${id}`, updates)
    return response.data
  }

  async deleteListing(id: number): Promise<void> {
    await this.api.delete(`/trading/listings/${id}`)
  }

  async uploadListingImage(file: File): Promise<{ url: string }> {
    const formData = new FormData()
    formData.append('image', file)
    const response = await this.api.post('/trading/listings/upload-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  }

  // Offer endpoints
  async createOffer(listingId: number, data: CreateOfferForm): Promise<{ offer: Offer }> {
    const response = await this.api.post(`/trading/listings/${listingId}/offers`, data)
    return response.data
  }

  async getOffers(): Promise<PaginatedResponse<Offer>> {
    const response = await this.api.get('/trading/offers')
    return response.data
  }

  async acceptOffer(id: number): Promise<{ offer: Offer }> {
    const response = await this.api.post(`/trading/offers/${id}/accept`)
    return response.data
  }

  async rejectOffer(id: number): Promise<{ offer: Offer }> {
    const response = await this.api.post(`/trading/offers/${id}/reject`)
    return response.data
  }

  async withdrawOffer(id: number): Promise<{ offer: Offer }> {
    const response = await this.api.post(`/trading/offers/${id}/withdraw`)
    return response.data
  }

  // Wishlist endpoints
  async getWishlist(): Promise<PaginatedResponse<WishlistItem>> {
    const response = await this.api.get('/trading/wishlist')
    return response.data
  }

  async addToWishlist(data: { card_id: number; max_price?: number; condition_preference?: string }): Promise<{ wishlist_item: WishlistItem }> {
    const response = await this.api.post('/trading/wishlist', data)
    return response.data
  }

  async removeFromWishlist(id: number): Promise<void> {
    await this.api.delete(`/trading/wishlist/${id}`)
  }

  async updateWishlistItem(id: number, updates: { max_price?: number; condition_preference?: string }): Promise<{ wishlist_item: WishlistItem }> {
    const response = await this.api.put(`/trading/wishlist/${id}`, updates)
    return response.data
  }

  async getAvailableWishlistItems(): Promise<{ available_items: WishlistItem[] }> {
    const response = await this.api.get('/trading/wishlist/available')
    return response.data
  }

  // Review endpoints
  async getUserReviews(userId: number, params?: any): Promise<{ reviews: UserReview[]; rating_summary: any }> {
    const response = await this.api.get(`/reviews/user/${userId}`, { params })
    return response.data
  }

  async createReview(data: CreateReviewForm): Promise<{ review: UserReview }> {
    const response = await this.api.post('/reviews/', data)
    return response.data
  }

  async updateReview(id: number, updates: Partial<CreateReviewForm>): Promise<{ review: UserReview }> {
    const response = await this.api.put(`/reviews/${id}`, updates)
    return response.data
  }

  async deleteReview(id: number): Promise<void> {
    await this.api.delete(`/reviews/${id}`)
  }

  async getMyReviews(): Promise<PaginatedResponse<UserReview>> {
    const response = await this.api.get('/reviews/my-reviews')
    return response.data
  }

  async flagReview(id: number, reason: string): Promise<void> {
    await this.api.post(`/reviews/${id}/flag`, { reason })
  }

  // Notification endpoints
  async getNotifications(params?: any): Promise<{ notifications: Notification[]; unread_count: number }> {
    const response = await this.api.get('/notifications/', { params })
    return response.data
  }

  async markNotificationRead(id: number): Promise<void> {
    await this.api.post(`/notifications/${id}/read`)
  }

  async markAllNotificationsRead(): Promise<void> {
    await this.api.post('/notifications/mark-all-read')
  }

  async deleteNotification(id: number): Promise<void> {
    await this.api.delete(`/notifications/${id}`)
  }

  async clearAllNotifications(): Promise<void> {
    await this.api.delete('/notifications/clear-all')
  }

  // Payment endpoints
  async createPaymentIntent(data: { offer_id: number; amount: number }): Promise<PaymentIntent> {
    const response = await this.api.post('/payments/create-payment-intent', data)
    return response.data
  }

  async confirmPayment(data: { payment_intent_id: string }): Promise<{ offer: Offer }> {
    const response = await this.api.post('/payments/confirm-payment', data)
    return response.data
  }

  async createRefund(data: { offer_id: number; reason?: string }): Promise<{ refund_id: string; amount: number }> {
    const response = await this.api.post('/payments/refund', data)
    return response.data
  }

  async getPaymentMethods(): Promise<{ payment_methods: any[]; currencies: any[] }> {
    const response = await this.api.get('/payments/payment-methods')
    return response.data
  }

  async getTransactionHistory(): Promise<PaginatedResponse<any>> {
    const response = await this.api.get('/payments/transaction-history')
    return response.data
  }

  // Health check
  async healthCheck(): Promise<{ status: string; message: string }> {
    const response = await this.api.get('/health')
    return response.data
  }

  // Currency endpoints
  async getExchangeRates(baseCurrency: string = 'USD'): Promise<any> {
    const response = await this.api.get(`/currency/exchange-rates?base=${baseCurrency}`)
    return response.data
  }

  async convertCurrency(amount: number, from: string, to: string): Promise<any> {
    const response = await this.api.post('/currency/convert', { amount, from, to })
    return response.data
  }

  async getCardPrices(cardId: number): Promise<any> {
    const response = await this.api.get(`/currency/card/${cardId}/prices`)
    return response.data
  }

  async getDailyChanges(limit: number = 10, sortBy: string = 'change_percent', order: string = 'desc'): Promise<any> {
    const response = await this.api.get(`/currency/cards/daily-changes?limit=${limit}&sort_by=${sortBy}&order=${order}`)
    return response.data
  }

  async translateCard(cardId: number): Promise<any> {
    const response = await this.api.get(`/currency/translate/card/${cardId}`)
    return response.data
  }

  async translateText(text: string, target: string, source: string = 'auto'): Promise<any> {
    const response = await this.api.post('/currency/translate/text', { text, target, source })
    return response.data
  }

  async getSupportedLanguages(): Promise<any> {
    const response = await this.api.get('/currency/languages')
    return response.data
  }

  // Admin endpoints
  async getAdminStats(): Promise<any> {
    const response = await this.api.get('/admin/stats')
    return response.data
  }

  async getUsers(params?: any): Promise<PaginatedResponse<any>> {
    const response = await this.api.get('/admin/users', { params })
    return response.data
  }

  async updateUserRole(userId: number, role: string): Promise<{ user: any }> {
    const response = await this.api.put(`/admin/users/${userId}/role`, { role })
    return response.data
  }

  async banUser(userId: number, data: { reason: string; duration?: string }): Promise<{ user: any }> {
    const response = await this.api.post(`/admin/users/${userId}/ban`, data)
    return response.data
  }

  async unbanUser(userId: number): Promise<{ user: any }> {
    const response = await this.api.post(`/admin/users/${userId}/unban`)
    return response.data
  }

  async getFlaggedReviews(params?: any): Promise<PaginatedResponse<any>> {
    const response = await this.api.get('/admin/reviews/flagged', { params })
    return response.data
  }

  async moderateReview(reviewId: number, action: 'approve' | 'delete', reason?: string): Promise<void> {
    await this.api.post(`/admin/reviews/${reviewId}/moderate`, { action, reason })
  }

  async getReportedListings(params?: any): Promise<PaginatedResponse<any>> {
    const response = await this.api.get('/admin/listings/reported', { params })
    return response.data
  }

  async moderateListing(listingId: number, action: 'approve' | 'delete', reason?: string): Promise<void> {
    await this.api.post(`/admin/listings/${listingId}/moderate`, { action, reason })
  }

  async getTransactionAnalytics(params?: any): Promise<any> {
    const response = await this.api.get('/admin/analytics/transactions', { params })
    return response.data
  }

  async getUserAnalytics(params?: any): Promise<any> {
    const response = await this.api.get('/admin/analytics/users', { params })
    return response.data
  }

  async getSystemConfig(): Promise<any[]> {
    const response = await this.api.get('/admin/config')
    return response.data
  }

  async updateSystemConfig(key: string, value: string): Promise<any> {
    const response = await this.api.put('/admin/config', { key, value })
    return response.data
  }

  async getModerationActions(params?: any): Promise<PaginatedResponse<any>> {
    const response = await this.api.get('/admin/moderation-actions', { params })
    return response.data
  }

  // Content moderation endpoints
  async getFlaggedContent(params?: any): Promise<PaginatedResponse<any>> {
    const response = await this.api.get('/admin/moderation/flagged', { params })
    return response.data
  }

  async getReviewsForModeration(params?: any): Promise<PaginatedResponse<any>> {
    const response = await this.api.get('/admin/moderation/reviews', { params })
    return response.data
  }

  async getListingsForModeration(params?: any): Promise<PaginatedResponse<any>> {
    const response = await this.api.get('/admin/moderation/listings', { params })
    return response.data
  }

  async moderateContent(id: number, action: string, reason?: string, contentType?: string): Promise<void> {
    await this.api.post(`/admin/moderation/${contentType || 'content'}/${id}`, { action, reason })
  }

  async flagContent(contentType: string, contentId: number, reason: string): Promise<void> {
    await this.api.post(`/moderation/flag`, { content_type: contentType, content_id: contentId, reason })
  }

  async getModerationHistory(params?: any): Promise<PaginatedResponse<any>> {
    const response = await this.api.get('/admin/moderation/history', { params })
    return response.data
  }

  // Analytics endpoints
  async getAnalytics(params?: any): Promise<any> {
    const response = await this.api.get('/admin/analytics', { params })
    return response.data
  }

  async getRevenueAnalytics(params?: any): Promise<any> {
    const response = await this.api.get('/admin/analytics/revenue', { params })
    return response.data
  }

  async getDashboardMetrics(params?: any): Promise<any> {
    const response = await this.api.get('/admin/analytics/metrics', { params })
    return response.data
  }

  async getTopCards(params?: any): Promise<any> {
    const response = await this.api.get('/admin/analytics/top-cards', { params })
    return response.data
  }

  async getGeographicData(params?: any): Promise<any> {
    const response = await this.api.get('/admin/analytics/geographic', { params })
    return response.data
  }

  // System management endpoints
  async getSystemStatus(): Promise<any> {
    const response = await this.api.get('/admin/system/status')
    return response.data
  }

  async restartService(serviceName: string): Promise<any> {
    const response = await this.api.post(`/admin/system/restart/${serviceName}`)
    return response.data
  }

  async clearCache(): Promise<any> {
    const response = await this.api.post('/admin/system/clear-cache')
    return response.data
  }

  // Profile management endpoints
  async uploadAvatar(file: File): Promise<{ avatar_url: string }> {
    const formData = new FormData()
    formData.append('avatar', file)
    const response = await this.api.post('/auth/upload-avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return response.data
  }

  async getUserProfile(userId: number): Promise<{ user: any }> {
    const response = await this.api.get(`/users/${userId}/profile`)
    return response.data
  }

  // Auction endpoints
  async getAuctions(filters?: any): Promise<PaginatedResponse<any>> {
    const response = await this.api.get('/auctions/', { params: filters })
    return response.data
  }

  async getAuction(id: number): Promise<{ auction: any }> {
    const response = await this.api.get(`/auctions/${id}`)
    return response.data
  }

  async createAuction(data: any): Promise<{ auction: any }> {
    const response = await this.api.post('/auctions/', data)
    return response.data
  }

  async updateAuction(id: number, updates: any): Promise<{ auction: any }> {
    const response = await this.api.put(`/auctions/${id}`, updates)
    return response.data
  }

  async deleteAuction(id: number): Promise<void> {
    await this.api.delete(`/auctions/${id}`)
  }

  async getAuctionBids(auctionId: number): Promise<{ bids: any[] }> {
    const response = await this.api.get(`/auctions/${auctionId}/bids`)
    return response.data
  }

  async placeBid(auctionId: number, data: any): Promise<{ bid: any }> {
    const response = await this.api.post(`/auctions/${auctionId}/bids`, data)
    return response.data
  }

  async getMyAuctions(): Promise<PaginatedResponse<any>> {
    const response = await this.api.get('/auctions/my-auctions')
    return response.data
  }

  async getMyBids(): Promise<PaginatedResponse<any>> {
    const response = await this.api.get('/auctions/my-bids')
    return response.data
  }

  async watchAuction(auctionId: number): Promise<{ watch: any }> {
    const response = await this.api.post(`/auctions/${auctionId}/watch`)
    return response.data
  }

  async unwatchAuction(auctionId: number): Promise<void> {
    await this.api.delete(`/auctions/${auctionId}/watch`)
  }

  async getWatchedAuctions(): Promise<PaginatedResponse<any>> {
    const response = await this.api.get('/auctions/watched')
    return response.data
  }
}

export const apiService = new ApiService()
export default apiService