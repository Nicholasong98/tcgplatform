import React, { useEffect } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './stores/authStore'
import { initializeTheme } from './stores/uiStore'
import { initializeNotificationListeners } from './stores/notificationStore'
import socketService from './services/socket'
import Layout from './components/layout/Layout'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import MarketplacePage from './pages/MarketplacePage'
import ListingsPage from './pages/ListingsPage'
import ProfilePage from './pages/ProfilePage'
import WishlistPage from './pages/WishlistPage'
import TransactionHistoryPage from './pages/TransactionHistoryPage'
import ReviewsPage from './pages/ReviewsPage'
import OffersPage from './pages/OffersPage'
import AuctionPage from './pages/AuctionPage'
import CreateAuctionPage from './pages/CreateAuctionPage'
import AuctionDetailPage from './pages/AuctionDetailPage'
import PriceTrackerPage from './pages/PriceTrackerPage'
import CurrencyDashboard from './pages/CurrencyDashboard'
import TestPage from './TestPage'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import UserManagementPage from './pages/admin/UserManagementPage'
import ContentModerationPage from './pages/admin/ContentModerationPage'
import AnalyticsPage from './pages/admin/AnalyticsPage'
import SystemConfigPage from './pages/admin/SystemConfigPage'
import AdminRoute from './components/admin/AdminRoute'
import AdminLayout from './components/admin/AdminLayout'
import NotificationManager from './components/notifications/NotificationManager'
// Temporarily comment out i18n to debug
// import './i18n' // Initialize i18n
import './App.css'

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
    },
  },
})

// Protected Route wrapper
interface ProtectedRouteProps {
  children: React.ReactNode
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated } = useAuthStore()
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  
  return <>{children}</>
}

// Public Route wrapper (redirect if authenticated)
interface PublicRouteProps {
  children: React.ReactNode
}

const PublicRoute: React.FC<PublicRouteProps> = ({ children }) => {
  const { isAuthenticated } = useAuthStore()
  
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }
  
  return <>{children}</>
}

function App() {
  const { isAuthenticated, token } = useAuthStore()

  useEffect(() => {
    // Initialize theme
    initializeTheme()
    
    // Initialize notification listeners
    initializeNotificationListeners()
    
    // Connect to socket if authenticated
    if (isAuthenticated && token) {
      socketService.connect(token)
    }
    
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
    
    // Cleanup on unmount
    return () => {
      socketService.disconnect()
    }
  }, [isAuthenticated, token])

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
          <NotificationManager />
          <Routes>
            {/* Public routes */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <LoginPage />
                </PublicRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicRoute>
                  <RegisterPage />
                </PublicRoute>
              }
            />
            
            {/* Protected routes */}
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Routes>
                      <Route path="/dashboard" element={<DashboardPage />} />
                      <Route path="/marketplace" element={<MarketplacePage />} />
                      <Route path="/listings" element={<ListingsPage />} />
                      <Route path="/auctions" element={<AuctionPage />} />
                      <Route path="/auctions/create" element={<CreateAuctionPage />} />
                      <Route path="/auctions/:id" element={<AuctionDetailPage />} />
                      <Route path="/price-tracker" element={<PriceTrackerPage />} />
                      <Route path="/currency" element={<CurrencyDashboard />} />
                      <Route path="/test" element={<TestPage />} />
                      <Route path="/wishlist" element={<WishlistPage />} />
                      <Route path="/profile" element={<ProfilePage />} />
                      <Route path="/transactions" element={<TransactionHistoryPage />} />
                      <Route path="/reviews" element={<ReviewsPage />} />
                      <Route path="/offers" element={<OffersPage />} />
                      
                      {/* Admin Routes */}
                      <Route path="/admin/*" element={
                        <AdminRoute>
                          <AdminLayout>
                            <Routes>
                              <Route path="/" element={<AdminDashboardPage />} />
                              <Route path="/users" element={<UserManagementPage />} />
                              <Route path="/moderation" element={<ContentModerationPage />} />
                              <Route path="/analytics" element={<AnalyticsPage />} />
                              <Route path="/config" element={<SystemConfigPage />} />
                              {/* Add more admin routes here */}
                            </Routes>
                          </AdminLayout>
                        </AdminRoute>
                      } />
                      <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                  </Layout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </Router>
    </QueryClientProvider>
  )
}

export default App
