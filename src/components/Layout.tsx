import { Outlet } from 'react-router-dom'

export function Layout() {
  return (
    <main>
      {/* сюда шапку/навигацию */}
      <Outlet />
    </main>
  )
}