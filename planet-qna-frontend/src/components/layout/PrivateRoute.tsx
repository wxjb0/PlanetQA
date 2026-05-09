import { Navigate, useLocation } from 'react-router-dom'
import { useUserStore } from '@/store/userStore'

export default function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isLoggedIn } = useUserStore()
  const location = useLocation()

  if (!isLoggedIn) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
  }

  return <>{children}</>
}
