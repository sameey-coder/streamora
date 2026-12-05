import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthSession } from '../hooks/useAuthSession.js'
import { isDeactivatedUser } from '../utils/roles.js'
import { PATHS } from './paths.js'

function RequireAuth({ children }) {
  const { user, isAuthenticated, loading, logout } = useAuthSession()
  const location = useLocation()
  const from = `${location.pathname}${location.search}${location.hash}`

  if (loading) {
    return <div className="min-h-[50vh]" aria-hidden="true" />
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={PATHS.login} replace state={{ from }} />
  }

  if (isDeactivatedUser(user)) {
    logout()
    return (
      <Navigate
        to={PATHS.login}
        replace
        state={{ from, message: 'Your account has been deactivated.' }}
      />
    )
  }

  return children ?? <Outlet />
}

export default RequireAuth
