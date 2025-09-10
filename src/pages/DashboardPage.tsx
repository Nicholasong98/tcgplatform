import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
// import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../stores/authStore'
import { useNotificationStore } from '../stores/notificationStore'
import apiService from '../services/api'

const DashboardPage: React.FC = () => {
  // const { t } = useTranslation()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { notifications, unreadCount } = useNotificationStore()

  // Fetch dashboard stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      // For now, return mock data since we don't have a stats endpoint
      return { total_users: 0 }
    },
  })

  // Fetch recent activity
  const { data: recentActivity, isLoading: activityLoading } = useQuery({
    queryKey: ['recent-activity'],
    queryFn: async () => {
      const response = await apiService.getOffers()
      return response
    },
  })

  // Fetch user's listings
  const { data: myListings, isLoading: listingsLoading } = useQuery({
    queryKey: ['my-listings'],
    queryFn: async () => {
      const response = await apiService.getListings({ seller_id: user?.id, page: 1, per_page: 5 })
      return response
    },
  })

  const StatCard = ({ title, value, icon, color }: { title: string; value: string | number; icon: string; color: string }) => (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center">
        <div className={`flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-md ${color} flex items-center justify-center text-white text-lg sm:text-xl`}>
          {icon}
        </div>
        <div className="ml-3 sm:ml-4">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
          <p className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">{value}</p>
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Welcome back, {user?.first_name || user?.username}! 👋
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Here's what's happening with your TCG trading activity today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title="Active Listings"
          value={myListings?.pagination?.total || 0}
          icon="📋"
          color="bg-blue-500"
        />
        <StatCard
          title="Pending Offers"
          value={recentActivity?.pagination?.total || 0}
          icon="💰"
          color="bg-green-500"
        />
        <StatCard
          title="Notifications"
          value={unreadCount}
          icon="🔔"
          color="bg-yellow-500"
        />
        <StatCard
          title="Platform Users"
          value={stats?.total_users || 0}
          icon="👥"
          color="bg-purple-500"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Offers</h2>
          </div>
          <div className="p-6">
            {activityLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse flex space-x-4">
                    <div className="rounded-full bg-gray-300 h-10 w-10"></div>
                    <div className="flex-1 space-y-2 py-1">
                      <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : recentActivity?.data && recentActivity.data.length > 0 ? (
              <div className="space-y-4">
                {recentActivity.data.map((offer: any) => (
                  <div key={offer.id} className="flex items-center space-x-3 sm:space-x-4 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 touch-manipulation">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-white ${
                      offer.status === 'accepted' ? 'bg-green-500' : 
                      offer.status === 'rejected' ? 'bg-red-500' : 'bg-blue-500'
                    }`}>
                      {offer.status === 'accepted' ? '✅' : 
                       offer.status === 'rejected' ? '❌' : '💰'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        MYR {offer.offer_price} for listing
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {offer.status} • {new Date(offer.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                No recent offers
              </p>
            )}
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Notifications</h2>
          </div>
          <div className="p-6">
            {notifications.length > 0 ? (
              <div className="space-y-4">
                {notifications.slice(0, 5).map((notification) => (
                  <div key={notification.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 touch-manipulation">
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                      <span className="text-sm">🔔</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {notification.title}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                        {notification.message}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">
                        {new Date(notification.created_at).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                No recent notifications
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          <button 
            onClick={() => navigate('/marketplace')}
            className="flex items-center space-x-3 p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors touch-manipulation min-h-[60px]"
          >
            <span className="text-2xl">🛍️</span>
            <div className="text-left">
              <p className="font-medium text-gray-900 dark:text-white">Browse Marketplace</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Find cards to buy</p>
            </div>
          </button>
          
          <button 
            onClick={() => navigate('/listings')}
            className="flex items-center space-x-3 p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors touch-manipulation min-h-[60px]"
          >
            <span className="text-2xl">➕</span>
            <div className="text-left">
              <p className="font-medium text-gray-900 dark:text-white">Create Listing</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Sell your cards</p>
            </div>
          </button>
          
          <button 
            onClick={() => navigate('/wishlist')}
            className="flex items-center space-x-3 p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors touch-manipulation min-h-[60px] sm:col-span-2 lg:col-span-1"
          >
            <span className="text-2xl">❤️</span>
            <div className="text-left">
              <p className="font-medium text-gray-900 dark:text-white">Manage Wishlist</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Track wanted cards</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage