import React from 'react'
import { useQuery } from '@tanstack/react-query'
import apiService from '../../services/api'
import useRoleAccess from '../../hooks/useRoleAccess'
import { AdminStats } from '../../types'

const AdminDashboardPage: React.FC = () => {
  const { hasPermission } = useRoleAccess()

  // Fetch admin stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => apiService.getAdminStats(),
    enabled: hasPermission('view_analytics'),
  })

  // Fetch recent activity (if user has permission)
  const { data: recentActivity } = useQuery({
    queryKey: ['admin-recent-activity'],
    queryFn: () => apiService.getModerationActions({ per_page: 10 }),
    enabled: hasPermission('moderate_content'),
  })

  const StatCard = ({ title, value, icon, color, trend }: {
    title: string
    value: string | number
    icon: string
    color: string
    trend?: { value: number; isPositive: boolean }
  }) => (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{value}</p>
          {trend && (
            <div className={`flex items-center mt-2 text-sm ${
              trend.isPositive ? 'text-green-600' : 'text-red-600'
            }`}>
              <span className="mr-1">{trend.isPositive ? '↗️' : '↘️'}</span>
              <span>{Math.abs(trend.value)}%</span>
            </div>
          )}
        </div>
        <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center`}>
          <span className="text-2xl">{icon}</span>
        </div>
      </div>
    </div>
  )

  const QuickActionCard = ({ title, description, icon, onClick, permission }: {
    title: string
    description: string
    icon: string
    onClick: () => void
    permission?: string
  }) => {
    const canAccess = !permission || hasPermission(permission as any)
    
    if (!canAccess) return null

    return (
      <button
        onClick={onClick}
        className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6 text-left hover:shadow-lg transition-shadow w-full"
      >
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
            <span className="text-2xl">{icon}</span>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">{description}</p>
          </div>
        </div>
      </button>
    )
  }

  if (statsLoading) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg text-white p-6">
        <h1 className="text-2xl font-bold">Welcome to Admin Dashboard</h1>
        <p className="mt-2 opacity-90">
          Monitor and manage your TCG platform from this central hub.
        </p>
      </div>

      {/* Stats Grid */}
      {hasPermission('view_analytics') && stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Users"
            value={stats.total_users?.toLocaleString() || '0'}
            icon="👥"
            color="bg-blue-100 dark:bg-blue-900"
            trend={{ value: 12, isPositive: true }}
          />
          <StatCard
            title="Active Listings"
            value={stats.active_listings?.toLocaleString() || '0'}
            icon="📋"
            color="bg-green-100 dark:bg-green-900"
            trend={{ value: 8, isPositive: true }}
          />
          <StatCard
            title="Total Revenue"
            value={`RM ${stats.revenue?.toLocaleString() || '0'}`}
            icon="💰"
            color="bg-yellow-100 dark:bg-yellow-900"
            trend={{ value: 15, isPositive: true }}
          />
          <StatCard
            title="Pending Reviews"
            value={stats.flagged_reviews || '0'}
            icon="⚠️"
            color="bg-red-100 dark:bg-red-900"
          />
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <QuickActionCard
            title="Manage Users"
            description="View and manage user accounts"
            icon="👥"
            onClick={() => window.location.href = '/admin/users'}
            permission="manage_users"
          />
          <QuickActionCard
            title="Moderate Content"
            description="Review flagged content and reports"
            icon="🛡️"
            onClick={() => window.location.href = '/admin/moderation'}
            permission="moderate_content"
          />
          <QuickActionCard
            title="View Analytics"
            description="Check platform performance metrics"
            icon="📈"
            onClick={() => window.location.href = '/admin/analytics'}
            permission="view_analytics"
          />
          <QuickActionCard
            title="System Settings"
            description="Configure system parameters"
            icon="⚙️"
            onClick={() => window.location.href = '/admin/config'}
            permission="manage_system"
          />
          <QuickActionCard
            title="Transaction Reports"
            description="Monitor payments and transactions"
            icon="💳"
            onClick={() => window.location.href = '/admin/transactions'}
            permission="manage_transactions"
          />
          <QuickActionCard
            title="Review Management"
            description="Handle user reviews and ratings"
            icon="⭐"
            onClick={() => window.location.href = '/admin/reviews'}
            permission="manage_reviews"
          />
        </div>
      </div>

      {/* Recent Activity */}
      {hasPermission('moderate_content') && recentActivity && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Recent Moderation Actions
            </h2>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              View All
            </button>
          </div>
          
          {recentActivity.data?.length > 0 ? (
            <div className="space-y-3">
              {recentActivity.data.slice(0, 5).map((action: any) => (
                <div key={action.id} className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                    <span className="text-sm">⚡</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {action.action} {action.target_type} #{action.target_id}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {action.reason} • {new Date(action.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 dark:text-gray-400 text-center py-4">
              No recent moderation actions
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default AdminDashboardPage