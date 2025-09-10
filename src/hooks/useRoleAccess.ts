import { useAuthStore } from '../stores/authStore'

export type UserRole = 'user' | 'admin' | 'moderator' | 'super_admin'

export type Permission = 
  | 'manage_users'
  | 'manage_listings'
  | 'manage_reviews'
  | 'manage_transactions'
  | 'manage_system'
  | 'view_analytics'
  | 'moderate_content'
  | 'manage_payments'

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  user: [],
  moderator: [
    'moderate_content',
    'manage_reviews',
    'view_analytics'
  ],
  admin: [
    'manage_users',
    'manage_listings',
    'manage_reviews',
    'manage_transactions',
    'view_analytics',
    'moderate_content',
    'manage_payments'
  ],
  super_admin: [
    'manage_users',
    'manage_listings',
    'manage_reviews',
    'manage_transactions',
    'manage_system',
    'view_analytics',
    'moderate_content',
    'manage_payments'
  ]
}

export const useRoleAccess = () => {
  const { user } = useAuthStore()

  const hasRole = (requiredRole: UserRole): boolean => {
    if (!user || !user.role) return false
    
    const roleHierarchy: Record<UserRole, number> = {
      user: 0,
      moderator: 1,
      admin: 2,
      super_admin: 3
    }
    
    const userRoleLevel = roleHierarchy[user.role as UserRole] || 0
    const requiredRoleLevel = roleHierarchy[requiredRole]
    
    return userRoleLevel >= requiredRoleLevel
  }

  const hasPermission = (permission: Permission): boolean => {
    if (!user || !user.role) return false
    
    const userRole = user.role as UserRole
    const rolePermissions = ROLE_PERMISSIONS[userRole] || []
    
    // Check role-based permissions
    if (rolePermissions.includes(permission)) return true
    
    // Check explicit user permissions
    if (user.permissions && user.permissions.includes(permission)) return true
    
    return false
  }

  const hasAnyPermission = (permissions: Permission[]): boolean => {
    return permissions.some(permission => hasPermission(permission))
  }

  const hasAllPermissions = (permissions: Permission[]): boolean => {
    return permissions.every(permission => hasPermission(permission))
  }

  const isAdmin = (): boolean => {
    return hasRole('admin')
  }

  const isModerator = (): boolean => {
    return hasRole('moderator')
  }

  const isSuperAdmin = (): boolean => {
    return hasRole('super_admin')
  }

  const canAccessAdmin = (): boolean => {
    return hasRole('moderator')
  }

  return {
    user,
    hasRole,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    isAdmin,
    isModerator,
    isSuperAdmin,
    canAccessAdmin,
    userRole: user?.role as UserRole,
    userPermissions: user?.permissions || []
  }
}

export default useRoleAccess