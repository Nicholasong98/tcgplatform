import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { AuthState, LoginForm, RegisterForm, User } from '../types'
import apiService from '../services/api'
import socketService from '../services/socket'

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (credentials: LoginForm) => {
        set({ isLoading: true })
        try {
          const response = await apiService.login(credentials)
          const { user, access_token } = response
          
          localStorage.setItem('auth_token', access_token)
          
          set({
            user,
            token: access_token,
            isAuthenticated: true,
            isLoading: false,
          })

          // Connect to socket
          socketService.connect(access_token)
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      register: async (userData: RegisterForm) => {
        set({ isLoading: true })
        try {
          const response = await apiService.register(userData)
          const { user, access_token } = response
          
          localStorage.setItem('auth_token', access_token)
          
          set({
            user,
            token: access_token,
            isAuthenticated: true,
            isLoading: false,
          })

          // Connect to socket
          socketService.connect(access_token)
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      logout: () => {
        localStorage.removeItem('auth_token')
        socketService.disconnect()
        
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        })
      },

      updateProfile: async (updates: Partial<User>) => {
        try {
          const response = await apiService.updateProfile(updates)
          const { user } = response
          
          set({ user })
        } catch (error) {
          throw error
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)