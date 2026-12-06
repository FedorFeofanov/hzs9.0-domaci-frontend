import { Link } from 'react-router-dom'
import { useListAdminEvents } from '../../api/generated'
import { AdminPageHeading } from '../../components/admin/AdminPageHeading'
import { PageMessage } from '../../components/PageMessage'
import { ROUTES, adminEventPath } from '../../constants/routes'

export function AdminEvents() {
  const events = useListAdminEvents()

  return (
    <>
      <AdminPageHeading title="Events">
        <Link className="action action-admin-create" to={ROUTES.ADMIN_NEW_EVENT}>Create event</Link>
      </AdminPageHeading>
      {events.isPending && <PageMessage>Loading events…</PageMessage>}
      {events.isError && <PageMessage onRetry={() => void events.refetch()}>We couldn’t load the events.</PageMessage>}
      {events.data?.length === 0 && <PageMessage>No events yet.</PageMessage>}
      {events.data && events.data.length > 0 && (
        <ul className="admin-records">
          {events.data.map((event) => (
            <li key={event.id}>
              <Link className="admin-record admin-record-link" to={adminEventPath(event.id)}>
                <span className="admin-record-copy">
                  <strong>{event.name}</strong>
                  <span>{event.prize_name}</span>
                </span>
                <span className="admin-record-meta">
                  <span className={event.is_finished ? '' : 'admin-is-open'}>{event.is_finished ? 'Finished' : 'Open'}</span>
                  <span>{event.cards_count} cards</span>
                  <span>{event.completions_count} completions</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
