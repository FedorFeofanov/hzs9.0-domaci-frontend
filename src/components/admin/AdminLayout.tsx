import { isAxiosError } from 'axios'
import { Link, Navigate, NavLink, Outlet, useMatch } from 'react-router-dom'
import { UserRole, useGetCurrentAccount } from '../../api/generated'
import { ROUTES } from '../../constants/routes'
import { tokenStorage } from '../../utils/token'
import { PageMessage } from '../PageMessage'
import { AdminPageHeading } from './AdminPageHeading'
import './admin.css'

export function AdminLayout() {
  const inEvents = useMatch({ path: ROUTES.ADMIN_EVENTS, end: false })
  const onEventsList = useMatch(ROUTES.ADMIN_EVENTS)
  const signedIn = Boolean(tokenStorage.get())
  const account = useGetCurrentAccount({ query: { enabled: signedIn, refetchOnMount: 'always' } })
  const sessionExpired = isAxiosError(account.error) && account.error.response?.status === 401
  const role = account.data?.role
  const isAdmin = role === UserRole.admin

  if (signedIn && (account.isPending || account.isFetching && !account.isFetchedAfterMount)) {
    return <PageMessage>Checking access…</PageMessage>
  }

  if (signedIn && account.isError && !sessionExpired) {
    return <PageMessage onRetry={() => void account.refetch()}>We couldn’t verify your account.</PageMessage>
  }

  if (!signedIn || sessionExpired || (!isAdmin && role !== UserRole.organizer)) {
    return (
      <div className="admin-area">
        <AdminPageHeading title="Administration" />
        <p className="admin-access-message">An administrator or organizer account is required.</p>
        <Link className="action action-primary" to={ROUTES.PROFILE}>Go to Profile</Link>
      </div>
    )
  }

  if (!isAdmin && !inEvents) return <Navigate to={ROUTES.ADMIN_EVENTS} replace />

  return (
    <div className="admin-area">
      {(isAdmin || !onEventsList) && (
        <nav className="admin-nav" aria-label="Administration">
          <NavLink to={ROUTES.ADMIN_EVENTS}>Events</NavLink>
          {isAdmin && <NavLink to={ROUTES.ADMIN_ACCOUNTS}>Accounts</NavLink>}
        </nav>
      )}
      <Outlet />
    </div>
  )
}
