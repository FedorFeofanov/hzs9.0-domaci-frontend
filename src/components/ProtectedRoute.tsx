import { Navigate, Outlet } from 'react-router-dom'
import { tokenStorage } from '../utils/token'
import { ROUTES } from '../constants/routes'

export function ProtectedRoute() {
  return tokenStorage.get() ? <Outlet /> : <Navigate to={ROUTES.LOGIN} replace />
}