// User types
export interface User {
  id: number
  username: string
  email: string
  first_name?: string
  last_name?: string
  phone?: string
  address?: string
  city?: string
  country?: string
  postal_code?: string
  avatar_url?: string
  is_verified: boolean
  is_active: boolean
  role: 'user' | 'admin' | 'moderator' | 'super_admin'
  permissions?: string[]
  email_notifications?: boolean
  push_notifications?: boolean
  offer_notifications?: boolean
  review_notifications?: boolean
  marketing_emails?: boolean
  created_at: string
  updated_at: string
  rating_summary?: UserRating
}

export interface UserRating {
  user_id: number
  total_reviews: number
  average_rating: number
  rating_distribution: {
    '1': number
    '2': number
    '3': number
    '4': number
    '5': number
  }
  seller_rating: number
  buyer_rating: number
  seller_review_count: number
  buyer_review_count: number
  trust_score: number
  last_updated: string
}

// Card types
export interface Card {
  id: number
  uuid: string
  name_jp: string
  name_en?: string
  card_id: string
  set_name?: string
  rarity?: string
  card_type?: string
  attribute?: string
  level?: number
  attack?: number
  defense?: number
  description?: string
  image_url?: string
  condition: string
  language: string
  price_jpy?: number
  price_myr?: number
  last_price_update?: string
  is_foil: boolean
  is_first_edition: boolean
  owner_id?: number
  created_at: string
  updated_at: string
}

// Trading types
export interface Listing {
  id: number
  card_id: number
  seller_id: number
  title: string
  description?: string
  price: number
  currency: string
  condition: string
  quantity: number
  is_active: boolean
  is_sold: boolean
  created_at: string
  updated_at: string
  card?: Card
  seller?: User
}

export interface Offer {
  id: number
  listing_id: number
  buyer_id: number
  offer_price: number
  message?: string
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn' | 'paid' | 'refunded'
  payment_intent_id?: string
  refund_id?: string
  paid_at?: string
  refunded_at?: string
  created_at: string
  updated_at: string
  buyer?: User
  listing?: Listing
}

// Wishlist types
export interface WishlistItem {
  id: number
  user_id: number
  card_id: number
  max_price?: number
  condition_preference?: string
  created_at: string
  card?: Card
}

// Review types
export interface UserReview {
  id: number
  reviewer_id: number
  reviewed_user_id: number
  transaction_id?: number
  rating: number
  title?: string
  comment?: string
  transaction_type: 'buyer' | 'seller'
  is_verified: boolean
  is_flagged: boolean
  created_at: string
  updated_at: string
  reviewer?: {
    id: number
    username: string
  }
}

// Notification types
export interface Notification {
  id: number
  user_id: number
  type: string
  title: string
  message: string
  data?: any
  is_read: boolean
  created_at: string
}

// Payment types
export interface PaymentIntent {
  client_secret: string
  payment_intent_id: string
  amount: number
  currency: string
}

export interface PaymentMethod {
  type: string
  name: string
  description: string
}

export interface Transaction {
  id: number
  listing_id: number
  buyer_id: number
  seller_id: number
  amount: number
  currency: string
  status: string
  payment_intent_id?: string
  refund_id?: string
  created_at: string
  user_role: 'buyer' | 'seller'
}

// API Response types
export interface ApiResponse<T> {
  data?: T
  message?: string
  error?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    pages: number
    per_page: number
    total: number
    has_next?: boolean
    has_prev?: boolean
  }
}

// Form types
export interface LoginForm {
  username: string
  password: string
}

export interface RegisterForm {
  username: string
  email: string
  password: string
  first_name?: string
  last_name?: string
}

export interface CreateListingForm {
  card_id: number
  title: string
  description?: string
  price: number
  currency: string
  condition: string
  quantity: number
  image_urls?: string[]
  is_active?: boolean
}

export interface CreateOfferForm {
  offer_price: number
  message?: string
}

export interface CreateReviewForm {
  reviewed_user_id: number
  rating: number
  title?: string
  comment?: string
  transaction_type: 'buyer' | 'seller'
  transaction_id?: number
}

// Search and filter types
export interface SearchFilters {
  q?: string
  page?: number
  per_page?: number
  rarity?: string
  card_type?: string
  set_name?: string
  min_price?: number
  max_price?: number
  condition?: string
  language?: string
  is_foil?: boolean
  is_first_edition?: boolean
  sort_by?: string
  sort_order?: 'asc' | 'desc'
}

// Store types
export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: LoginForm) => Promise<void>
  register: (userData: RegisterForm) => Promise<void>
  logout: () => void
  updateProfile: (updates: Partial<User>) => Promise<void>
}

export interface NotificationState {
  notifications: Notification[]
  unreadCount: number
  isConnected: boolean
  addNotification: (notification: Notification) => void
  markAsRead: (id: number) => void
  markAllAsRead: () => void
  removeNotification: (id: number) => void
  clearAll: () => void
}

export interface UIState {
  theme: 'light' | 'dark'
  sidebarOpen: boolean
  mobileMenuOpen: boolean
  toggleTheme: () => void
  toggleSidebar: () => void
  toggleMobileMenu: () => void
}

// Socket types
export interface SocketEvents {
  notification: (notification: Notification) => void
  offer_update: (offer: Offer) => void
  listing_update: (listing: Listing) => void
  payment_update: (payment: any) => void
  review_update: (review: UserReview) => void
}

// Admin types
export interface AdminStats {
  total_users: number
  active_users: number
  total_listings: number
  active_listings: number
  total_transactions: number
  revenue: number
  flagged_reviews: number
  pending_verifications: number
}

export interface AdminUser extends User {
  last_login?: string
  login_count: number
  is_banned: boolean
  ban_reason?: string
  banned_until?: string
}

export interface ModerationAction {
  id: number
  admin_id: number
  target_type: 'user' | 'listing' | 'review' | 'transaction'
  target_id: number
  action: 'ban' | 'unban' | 'delete' | 'approve' | 'reject' | 'flag' | 'unflag'
  reason: string
  created_at: string
  admin?: User
}

export interface SystemConfig {
  id: number
  key: string
  value: string
  description: string
  updated_at: string
  updated_by?: number
}

export interface FlaggedContent {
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

export interface ContentModerationAction {
  id: number
  content_type: 'review' | 'listing' | 'message'
  content_id: number
  action: 'approve' | 'reject' | 'remove' | 'flag' | 'unflag'
  reason?: string
  moderator_id: number
  moderator?: User
  created_at: string
}

export interface ModerationQueue {
  flagged_content: FlaggedContent[]
  pending_reviews: UserReview[]
  pending_listings: Listing[]
  recent_actions: ContentModerationAction[]
}

// Auction types
export interface Auction {
  id: number
  card_id: number
  seller_id: number
  title: string
  description?: string
  starting_price: number
  current_price: number
  reserve_price?: number
  currency: string
  condition: string
  duration_hours: number
  start_time: string
  end_time: string
  status: 'pending' | 'active' | 'ended' | 'cancelled' | 'completed'
  is_reserve_met: boolean
  bid_count: number
  created_at: string
  updated_at: string
  card?: Card
  seller?: User
  current_bid?: Bid
  winning_bid?: Bid
  watchers?: AuctionWatch[]
  watch_count?: number
}

export interface Bid {
  id: number
  auction_id: number
  bidder_id: number
  amount: number
  is_automatic: boolean
  max_amount?: number
  created_at: string
  bidder?: User
  auction?: Auction
}

export interface AuctionWatch {
  id: number
  user_id: number
  auction_id: number
  created_at: string
  user?: User
  auction?: Auction
}

export interface CreateAuctionForm {
  card_id: number
  title: string
  description?: string
  starting_price: number
  reserve_price?: number
  currency: string
  condition: string
  duration_hours: number
}

export interface CreateBidForm {
  amount: number
  max_amount?: number  // For automatic bidding
}

// Auction form types
