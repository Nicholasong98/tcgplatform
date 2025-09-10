import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useAuthStore } from '../../stores/authStore'
import { LoginForm } from '../../types'
import Button from '../../components/ui/Button'

const LoginPage: React.FC = () => {
  const { login, isLoading } = useAuthStore()
  const { register, handleSubmit } = useForm<LoginForm>()
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (data: LoginForm) => {
    try {
      setError(null)
      await login(data)
    } catch (error: any) {
      console.error('Login failed:', error)
      let errorMessage = 'Login failed. Please try again.'
      
      if (error.response?.status === 401) {
        errorMessage = 'Invalid username or password.'
      } else if (error.response?.status === 429) {
        errorMessage = 'Too many login attempts. Please try again later.'
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error
      } else if (error.message) {
        errorMessage = error.message
      }
      
      setError(errorMessage)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50" style={{ backgroundColor: '#f9fafb' }}>
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-lg" style={{ backgroundColor: 'white', border: '1px solid #ccc' }}>
        <div className="text-center">
          <h1 className="text-4xl font-bold text-blue-600 mb-2" style={{ color: '#2563eb' }}>🃏 TCG Platform</h1>
          <h2 className="text-2xl font-bold text-gray-900 mb-6" style={{ color: '#111827' }}>Sign In</h2>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2" style={{ color: '#374151' }}>Username</label>
            <input
              {...register('username', { required: true })}
              type="text"
              placeholder="Enter your username"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              style={{ backgroundColor: 'white', color: '#111827', border: '1px solid #d1d5db' }}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2" style={{ color: '#374151' }}>Password</label>
            <input
              {...register('password', { required: true })}
              type="password"
              placeholder="Enter your password"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              style={{ backgroundColor: 'white', color: '#111827', border: '1px solid #d1d5db' }}
            />
          </div>
          <Button type="submit" className="w-full py-3 text-lg" isLoading={isLoading} disabled={isLoading} style={{ backgroundColor: '#2563eb', color: 'white' }}>
            {isLoading ? 'Signing In...' : 'Sign In'}
          </Button>
        </form>
        <div className="text-center">
          <p className="text-sm text-gray-600" style={{ color: '#6b7280' }}>
            Don't have an account? <a href="/register" className="text-blue-600 hover:text-blue-700" style={{ color: '#2563eb' }}>Sign up</a>
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginPage