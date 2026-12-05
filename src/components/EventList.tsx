import { useId } from 'react'
import { Link } from 'react-router-dom'
import type { PublicEvent } from '../api/generated'
import { eventPath } from '../constants/routes'
import { EventBadge } from './EventBadge'

export function EventList({ title, events }: { title: string; events: PublicEvent[] }) {
  const headingId = useId()

  if (events.length === 0) return null
  return (
    <section className="event-group" aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>
      <ul>
        {events.map((event) => (
          <li key={event.id}>
            <Link
              className={event.is_finished ? 'event-row' : 'event-row event-row-open'}
              to={eventPath(event.id)}
            >
              <EventBadge />
              <span className="event-row-name">{event.name}</span>
              <span className="event-state">{event.is_finished ? 'Finished' : 'Open'}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
