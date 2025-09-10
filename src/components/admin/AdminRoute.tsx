import React from 'react'
import { Navigate } from 'react-router-dom'
import useRoleAccess, { Permission, UserRole } from '../../hooks/useRoleAccess'

interface AdminRouteProps {
  children: React.ReactNode
  requiredRole?: UserRole
  requiredPermissions?: Permission[]
  requireAll?: boolean // If true, user must have ALL permissions; if false, ANY permission
}

const AdminRoute: React.FC<AdminRouteProps> = ({ 
  children, 
  requiredRole = 'moderator',
  requiredPermissions = [],
  requireAll = false
}) => {
  const { hasRole, hasAnyPermission, hasAllPermissions, canAccessAdmin } = useRoleAccess()

  // Check if user can access admin area at all
  if (!canAccessAdmin()) {
    return <Navigate to="/dashboard" replace />
  }

  // Check role requirement
  if (requiredRole && !hasRole(requiredRole)) {
    return <Navigate to="/admin" replace />
  }

  // Check permission requirements
  if (requiredPermissions.length > 0) {
    const hasRequiredPermissions = requireAll 
      ? hasAllPermissions(requiredPermissions)
      : hasAnyPermission(requiredPermissions)
    
    if (!hasRequiredPermissions) {
      return <Navigate to="/admin" replace />
    }
  }

  return <>{children}</>
}

export default AdminRoute