import type { ReactNode } from 'react'

export function AdminPageHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="admin-heading">
      <h1>{title}</h1>
      {children && <div className="admin-actions">{children}</div>}
    </header>
  )
}
