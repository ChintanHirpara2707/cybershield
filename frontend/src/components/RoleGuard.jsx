import { useAuth } from '../context/AuthContext'
import Forbidden from '../pages/Forbidden'

/**
 * @param {string[]} roles - User must have one of these roles (e.g. ['admin'])
 */
export default function RoleGuard({ roles, children }) {
  const { hasRole } = useAuth()

  if (!hasRole(roles)) {
    return <Forbidden />
  }

  return children
}
