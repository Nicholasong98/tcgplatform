import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import apiService from '../../services/api'
import useRoleAccess from '../../hooks/useRoleAccess'

interface AnalyticsData {
  overview: {
    total_revenue: number
    total_transactions: number
    total_users: number
    active_listings: number
    growth_rate: number
  }
  revenue_chart: {
    labels: string[]
    values: number[]
  }
  user_growth: {
    labels: string[]
    values: number[]
  }
  transaction_volume: {
    labels: string[]
    values: number[]
  }
  top_cards: Array<{
    card_name: string
    transaction_count: number
    total_revenue: number
  }>
  geographic_distribution: Array<{
    region: string
    user_count: number
    revenue: number
  }>
}

const AnalyticsPage: React.FC = () => {
  const { hasPermission } = useRoleAccess()
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d')
  const [metric, setMetric] = useState<'revenue' | 'users' | 'transactions'>('revenue')

  // Fetch analytics data
  const { data: analyticsData, isLoading } = useQuery({
    queryKey: ['analytics', timeRange, metric],
    queryFn: () => apiService.getAnalytics({ time_range: timeRange, metric }),
    enabled: hasPermission('view_analytics'),
  })

  // Fetch user analytics
  const { data: userAnalytics } = useQuery({
    queryKey: ['user-analytics', timeRange],
    queryFn: () => apiService.getUserAnalytics({ time_range: timeRange }),
    enabled: hasPermission('view_analytics'),
  })

  // Fetch transaction analytics
  const { data: transactionAnalytics } = useQuery({
    queryKey: ['transaction-analytics', timeRange],
    queryFn: () => apiService.getTransactionAnalytics({ time_range: timeRange }),
    enabled: hasPermission('view_analytics'),
  })

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num)
  }

  const getGrowthColor = (rate: number) => {
    if (rate > 0) return 'text-green-600'
    if (rate < 0) return 'text-red-600'
    return 'text-gray-600'
  }

  if (!hasPermission('view_analytics')) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Access Denied</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          You don't have permission to view analytics.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Analytics & Reports
        </h1>
        <div className="flex space-x-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as typeof timeRange)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="1y">Last Year</option>
          </select>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
            Export Report
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Loading analytics...</p>
        </div>
      ) : (
        <>
          {/* Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Revenue</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(analyticsData?.overview?.total_revenue || 0)}
                  </p>
                </div>
                <div className="p-3 bg-green-100 dark:bg-green-900 rounded-full">
                  <span className="text-2xl">💰</span>
                </div>
              </div>
              <div className="mt-4">
                <span className={`text-sm font-medium ${getGrowthColor(analyticsData?.overview?.growth_rate || 0)}`}>
                  {analyticsData?.overview?.growth_rate > 0 ? '↗' : '↘'} 
                  {Math.abs(analyticsData?.overview?.growth_rate || 0).toFixed(1)}%
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">vs last period</span>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Transactions</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatNumber(analyticsData?.overview?.total_transactions || 0)}
                  </p>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
                  <span className="text-2xl">🔄</span>
                </div>
              </div>
              <div className="mt-4">
                <span className="text-sm font-medium text-green-600">
                  ↗ 12.5%
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">vs last period</span>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Users</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatNumber(analyticsData?.overview?.total_users || 0)}
                  </p>
                </div>
                <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-full">
                  <span className="text-2xl">👥</span>
                </div>
              </div>
              <div className="mt-4">
                <span className="text-sm font-medium text-green-600">
                  ↗ 8.2%
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">vs last period</span>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Listings</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatNumber(analyticsData?.overview?.active_listings || 0)}
                  </p>
                </div>
                <div className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-full">
                  <span className="text-2xl">📋</span>
                </div>
              </div>
              <div className="mt-4">
                <span className="text-sm font-medium text-green-600">
                  ↗ 15.3%
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">vs last period</span>
              </div>
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Chart */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Revenue Trend</h3>
                <select
                  value={metric}
                  onChange={(e) => setMetric(e.target.value as typeof metric)}
                  className="text-sm px-3 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="revenue">Revenue</option>
                  <option value="users">Users</option>
                  <option value="transactions">Transactions</option>
                </select>
              </div>
              
              {/* Placeholder for chart */}
              <div className="h-64 bg-gray-50 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-2">📈</div>
                  <p className="text-gray-600 dark:text-gray-400">Chart visualization would go here</p>
                  <p className="text-sm text-gray-500 dark:text-gray-500">
                    Integration with Chart.js or similar library needed
                  </p>
                </div>
              </div>
            </div>

            {/* User Growth Chart */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">User Growth</h3>
              
              {/* Placeholder for chart */}
              <div className="h-64 bg-gray-50 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-2">📊</div>
                  <p className="text-gray-600 dark:text-gray-400">User growth chart would go here</p>
                  <p className="text-sm text-gray-500 dark:text-gray-500">
                    Showing new registrations over time
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Tables Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Cards */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Top Trading Cards</h3>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {[
                    { name: 'Black Lotus', transactions: 45, revenue: 675000 },
                    { name: 'Ancestral Recall', transactions: 38, revenue: 285000 },
                    { name: 'Time Walk', transactions: 32, revenue: 192000 },
                    { name: 'Mox Sapphire', transactions: 28, revenue: 168000 },
                    { name: 'Mox Ruby', transactions: 25, revenue: 150000 },
                  ].map((card, index) => (
                    <div key={card.name} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400 w-4">
                          #{index + 1}
                        </span>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{card.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {card.transactions} transactions
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {formatCurrency(card.revenue)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Geographic Distribution */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Geographic Distribution</h3>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {[
                    { region: 'North America', users: 2847, revenue: 1250000 },
                    { region: 'Europe', users: 1923, revenue: 890000 },
                    { region: 'Asia Pacific', users: 1456, revenue: 650000 },
                    { region: 'South America', users: 678, revenue: 295000 },
                    { region: 'Other', users: 234, revenue: 125000 },
                  ].map((region) => (
                    <div key={region.region} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{region.region}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {formatNumber(region.users)} users
                        </p>
                      </div>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {formatCurrency(region.revenue)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Activity</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {[
                  { type: 'transaction', message: 'Large transaction completed: Black Lotus for $15,000', time: '2 minutes ago' },
                  { type: 'user', message: 'New user registration: ProTrader2024', time: '5 minutes ago' },
                  { type: 'listing', message: 'High-value listing created: Ancestral Recall ($7,500)', time: '12 minutes ago' },
                  { type: 'review', message: 'New 5-star review from @CardCollector', time: '18 minutes ago' },
                  { type: 'flag', message: 'Content flagged for review: Listing #4829', time: '25 minutes ago' },
                ].map((activity, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className={`p-2 rounded-full ${
                      activity.type === 'transaction' ? 'bg-green-100 dark:bg-green-900' :
                      activity.type === 'user' ? 'bg-blue-100 dark:bg-blue-900' :
                      activity.type === 'listing' ? 'bg-purple-100 dark:bg-purple-900' :
                      activity.type === 'review' ? 'bg-yellow-100 dark:bg-yellow-900' :
                      'bg-red-100 dark:bg-red-900'
                    }`}>
                      <span className="text-sm">
                        {activity.type === 'transaction' ? '💰' :
                         activity.type === 'user' ? '👤' :
                         activity.type === 'listing' ? '📋' :
                         activity.type === 'review' ? '⭐' : '🚩'}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900 dark:text-white">{activity.message}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default AnalyticsPage