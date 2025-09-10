import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiService from '../../services/api'
import useRoleAccess from '../../hooks/useRoleAccess'

interface SystemConfig {
  id: number
  key: string
  value: string
  description: string
  category: string
  data_type: 'string' | 'number' | 'boolean' | 'json'
  updated_at: string
  updated_by?: number
}

interface SystemStatus {
  status: 'healthy' | 'warning' | 'error'
  services: {
    database: { status: string; response_time: number }
    redis: { status: string; response_time: number }
    api: { status: string; response_time: number }
    websocket: { status: string; response_time: number }
  }
  metrics: {
    cpu_usage: number
    memory_usage: number
    disk_usage: number
    active_connections: number
  }
  uptime: string
  last_check: string
}

const SystemConfigPage: React.FC = () => {
  const queryClient = useQueryClient()
  const { hasPermission } = useRoleAccess()
  const [activeTab, setActiveTab] = useState<'config' | 'monitoring'>('config')
  const [editingConfig, setEditingConfig] = useState<SystemConfig | null>(null)
  const [configValue, setConfigValue] = useState('')

  // Fetch system configuration
  const { data: systemConfig, isLoading: configLoading } = useQuery({
    queryKey: ['system-config'],
    queryFn: () => apiService.getSystemConfig(),
    enabled: hasPermission('manage_system') && activeTab === 'config',
  })

  // Fetch system status
  const { data: systemStatus, isLoading: statusLoading } = useQuery({
    queryKey: ['system-status'],
    queryFn: () => apiService.getSystemStatus(),
    enabled: hasPermission('manage_system') && activeTab === 'monitoring',
    refetchInterval: 30000, // Refresh every 30 seconds
  })

  // Update configuration mutation
  const updateConfigMutation = useMutation({
    mutationFn: ({ key, value }: { key: string; value: string }) =>
      apiService.updateSystemConfig(key, value),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-config'] })
      setEditingConfig(null)
      setConfigValue('')
    },
  })

  const handleEditConfig = (config: SystemConfig) => {
    setEditingConfig(config)
    setConfigValue(config.value)
  }

  const handleSaveConfig = () => {
    if (editingConfig) {
      updateConfigMutation.mutate({
        key: editingConfig.key,
        value: configValue,
      })
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'online':
        return 'text-green-600 bg-green-100'
      case 'warning':
        return 'text-yellow-600 bg-yellow-100'
      case 'error':
      case 'offline':
        return 'text-red-600 bg-red-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const getUsageColor = (percentage: number) => {
    if (percentage > 80) return 'bg-red-500'
    if (percentage > 60) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  if (!hasPermission('manage_system')) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Access Denied</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          You don't have permission to manage system configuration.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          System Management
        </h1>
        <div className="flex space-x-2">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
            Export Config
          </button>
          <button className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
            Backup System
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'config', label: 'Configuration' },
            { key: 'monitoring', label: 'System Monitoring' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Configuration Tab */}
      {activeTab === 'config' && (
        <div className="space-y-6">
          {configLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600 dark:text-gray-400">Loading configuration...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Payment Configuration */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Payment Settings</h3>
                </div>
                <div className="p-6 space-y-4">
                  {[
                    { key: 'stripe_public_key', label: 'Stripe Public Key', value: 'pk_test_...', type: 'string' },
                    { key: 'payment_fee_percentage', label: 'Platform Fee (%)', value: '5.0', type: 'number' },
                    { key: 'minimum_transaction', label: 'Minimum Transaction ($)', value: '10.00', type: 'number' },
                    { key: 'auto_payout_enabled', label: 'Auto Payout Enabled', value: 'true', type: 'boolean' },
                  ].map((config) => (
                    <div key={config.key} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{config.label}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{config.key}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {config.type === 'boolean' ? (config.value === 'true' ? '✓' : '✗') : config.value}
                        </span>
                        <button
                          onClick={() => handleEditConfig({
                            id: 1,
                            key: config.key,
                            value: config.value,
                            description: config.label,
                            category: 'payment',
                            data_type: config.type as any,
                            updated_at: new Date().toISOString()
                          })}
                          className="text-blue-600 hover:text-blue-800 text-sm"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Security Configuration */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Security Settings</h3>
                </div>
                <div className="p-6 space-y-4">
                  {[
                    { key: 'session_timeout', label: 'Session Timeout (hours)', value: '24', type: 'number' },
                    { key: 'max_login_attempts', label: 'Max Login Attempts', value: '5', type: 'number' },
                    { key: 'require_email_verification', label: 'Email Verification Required', value: 'true', type: 'boolean' },
                    { key: 'two_factor_enabled', label: 'Two-Factor Auth Available', value: 'false', type: 'boolean' },
                  ].map((config) => (
                    <div key={config.key} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{config.label}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{config.key}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {config.type === 'boolean' ? (config.value === 'true' ? '✓' : '✗') : config.value}
                        </span>
                        <button
                          onClick={() => handleEditConfig({
                            id: 2,
                            key: config.key,
                            value: config.value,
                            description: config.label,
                            category: 'security',
                            data_type: config.type as any,
                            updated_at: new Date().toISOString()
                          })}
                          className="text-blue-600 hover:text-blue-800 text-sm"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Application Configuration */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Application Settings</h3>
                </div>
                <div className="p-6 space-y-4">
                  {[
                    { key: 'app_name', label: 'Application Name', value: 'TCG Trading Platform', type: 'string' },
                    { key: 'maintenance_mode', label: 'Maintenance Mode', value: 'false', type: 'boolean' },
                    { key: 'registration_enabled', label: 'User Registration', value: 'true', type: 'boolean' },
                    { key: 'max_file_upload_size', label: 'Max Upload Size (MB)', value: '10', type: 'number' },
                  ].map((config) => (
                    <div key={config.key} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{config.label}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{config.key}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {config.type === 'boolean' ? (config.value === 'true' ? '✓' : '✗') : config.value}
                        </span>
                        <button
                          onClick={() => handleEditConfig({
                            id: 3,
                            key: config.key,
                            value: config.value,
                            description: config.label,
                            category: 'application',
                            data_type: config.type as any,
                            updated_at: new Date().toISOString()
                          })}
                          className="text-blue-600 hover:text-blue-800 text-sm"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Email Configuration */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Email Settings</h3>
                </div>
                <div className="p-6 space-y-4">
                  {[
                    { key: 'smtp_host', label: 'SMTP Host', value: 'smtp.sendgrid.net', type: 'string' },
                    { key: 'smtp_port', label: 'SMTP Port', value: '587', type: 'number' },
                    { key: 'from_email', label: 'From Email', value: 'noreply@tcgplatform.com', type: 'string' },
                    { key: 'email_notifications', label: 'Email Notifications', value: 'true', type: 'boolean' },
                  ].map((config) => (
                    <div key={config.key} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{config.label}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{config.key}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {config.type === 'boolean' ? (config.value === 'true' ? '✓' : '✗') : config.value}
                        </span>
                        <button
                          onClick={() => handleEditConfig({
                            id: 4,
                            key: config.key,
                            value: config.value,
                            description: config.label,
                            category: 'email',
                            data_type: config.type as any,
                            updated_at: new Date().toISOString()
                          })}
                          className="text-blue-600 hover:text-blue-800 text-sm"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Monitoring Tab */}
      {activeTab === 'monitoring' && (
        <div className="space-y-6">
          {statusLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600 dark:text-gray-400">Loading system status...</p>
            </div>
          ) : (
            <>
              {/* System Overview */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">System Overview</h3>
                  <div className="flex items-center space-x-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor('healthy')}`}>
                      System Healthy
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Uptime: 15 days, 4 hours
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">1,247</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Active Users</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">892</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Database Connections</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">45ms</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Avg Response Time</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">99.9%</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Uptime (30d)</div>
                  </div>
                </div>
              </div>

              {/* Service Status */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Service Status</h3>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[
                      { name: 'Database', status: 'online', responseTime: 12 },
                      { name: 'Redis Cache', status: 'online', responseTime: 3 },
                      { name: 'API Gateway', status: 'online', responseTime: 25 },
                      { name: 'WebSocket', status: 'online', responseTime: 8 },
                    ].map((service) => (
                      <div key={service.name} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className={`w-3 h-3 rounded-full ${service.status === 'online' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                          <span className="font-medium text-gray-900 dark:text-white">{service.name}</span>
                        </div>
                        <div className="text-right">
                          <div className={`text-sm font-medium ${getStatusColor(service.status)}`}>
                            {service.status.charAt(0).toUpperCase() + service.status.slice(1)}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{service.responseTime}ms</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Resource Usage */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Resource Usage</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-6">
                    {[
                      { label: 'CPU Usage', value: 45, max: 100, unit: '%' },
                      { label: 'Memory Usage', value: 68, max: 100, unit: '%' },
                      { label: 'Disk Usage', value: 34, max: 100, unit: '%' },
                      { label: 'Network I/O', value: 23, max: 100, unit: 'MB/s' },
                    ].map((metric) => (
                      <div key={metric.label}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-700 dark:text-gray-300">{metric.label}</span>
                          <span className="text-gray-900 dark:text-white">{metric.value}{metric.unit}</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${getUsageColor(metric.value)}`}
                            style={{ width: `${(metric.value / metric.max) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Edit Configuration Modal */}
      {editingConfig && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Edit Configuration
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {editingConfig.description}
                </label>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                  Key: {editingConfig.key}
                </p>
                
                {editingConfig.data_type === 'boolean' ? (
                  <select
                    value={configValue}
                    onChange={(e) => setConfigValue(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="true">True</option>
                    <option value="false">False</option>
                  </select>
                ) : (
                  <input
                    type={editingConfig.data_type === 'number' ? 'number' : 'text'}
                    value={configValue}
                    onChange={(e) => setConfigValue(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                )}
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setEditingConfig(null)}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveConfig}
                disabled={updateConfigMutation.isPending}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {updateConfigMutation.isPending ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SystemConfigPage