import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import useRoleAccess, { Permission } from '../../hooks/useRoleAccess'

const AdminSidebar: React.FC = () => {
  const location = useLocation()
  const { hasPermission, userRole } = useRoleAccess()

  const navigationItems: Array<{
    label: string
    path: string
    icon: string
    permission: Permission | null
  }> = [
    {
      label: 'Overview',
      path: '/admin',
      icon: '📊',
      permission: null
    },
    {
      label: 'User Management',
      path: '/admin/users',
      icon: '👥',
      permission: 'manage_users'
    },
    {
      label: 'Content Moderation',
      path: '/admin/moderation',
      icon: '🛡️',
      permission: 'moderate_content'
    },
    {
      label: 'Listings Management',
      path: '/admin/listings',
      icon: '📋',
      permission: 'manage_listings'
    },
    {
      label: 'Reviews Management',
      path: '/admin/reviews',
      icon: '⭐',
      permission: 'manage_reviews'
    },
    {
      label: 'Transactions',
      path: '/admin/transactions',
      icon: '💳',
      permission: 'manage_transactions'
    },
    {
      label: 'Analytics',
      path: '/admin/analytics',
      icon: '📈',
      permission: 'view_analytics'
    },
    {
      label: 'System Config',
      path: '/admin/config',
      icon: '⚙️',
      permission: 'manage_system'
    }
  ]

  const visibleItems = navigationItems.filter(item => 
    !item.permission || hasPermission(item.permission)
  )

  return (
    <div className="w-64 bg-gray-900 text-white h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-xl font-bold text-white">Admin Panel</h1>
        <p className="text-sm text-gray-400 mt-1">
          Role: {userRole}
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {visibleItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  location.pathname === item.path
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:text-white hover:bg-gray-800'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-700">
        <Link
          to="/dashboard"
          className="flex items-center space-x-3 px-4 py-2 text-gray-400 hover:text-white transition-colors"
        >
          <span>⬅️</span>
          <span>Back to Platform</span>
        </Link>
      </div>
    </div>
  )
}

export default AdminSidebar