import { isAxiosError } from 'axios'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { UserRole, useGetCurrentAccount } from '../../api/generated'
import { ROUTES } from '../../constants/routes'
import { tokenStorage } from '../../utils/token'
import { PageMessage } from '../PageMessage'
import { AdminPageHeading } from './AdminPageHeading'
import './admin.css'

export function AdminLayout() {
  const signedIn = Boolean(tokenStorage.get())
  const account = useGetCurrentAccount({ query: { enabled: signedIn, refetchOnMount: 'always' } })
  const sessionExpired = isAxiosError(account.error) && account.error.response?.status === 401

  if (signedIn && (account.isPending || account.isFetching && !account.isFetchedAfterMount)) {
    return <PageMessage>Checking administrator access…</PageMessage>
  }

  if (signedIn && account.isError && !sessionExpired) {
    return <PageMessage onRetry={() => void account.refetch()}>We couldn’t verify your account.</PageMessage>
  }

  if (!signedIn || sessionExpired || account.data?.role !== UserRole.admin) {
    return (
      <div className="admin-area">
        <AdminPageHeading title="Administration" />
        <p className="admin-access-message">An administrator account is required.</p>
        <Link className="action action-primary" to={ROUTES.PROFILE}>Go to Profile</Link>
      </div>
    )
  }

  return (
    <div className="admin-area">
      <nav className="admin-nav" aria-label="Administration">
        <NavLink to={ROUTES.ADMIN_EVENTS}>Events</NavLink>
        <NavLink to={ROUTES.ADMIN_ACCOUNTS}>Accounts</NavLink>
      </nav>
      <Outlet />
    </div>
  )
}
