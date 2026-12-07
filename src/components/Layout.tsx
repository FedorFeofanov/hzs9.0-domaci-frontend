import { Link, Outlet, useMatch } from 'react-router-dom'
import { ROUTES } from '../constants/routes'
import { Icon } from './Icon'

export function Layout() {
  const onProfile = useMatch(ROUTES.PROFILE)

  return (
    <div className="shell">
      <header className="site-header">
        <Link className="wordmark" to={ROUTES.HOME} aria-label="Trackside home">Trackside</Link>
        <Link
          className="header-link"
          to={onProfile ? ROUTES.HOME : ROUTES.PROFILE}
          aria-label={onProfile ? 'Home' : 'Profile'}
        >
          <Icon name={onProfile ? 'home' : 'user'} />
        </Link>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </div>
  )
}
