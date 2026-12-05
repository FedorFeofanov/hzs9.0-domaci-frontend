import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useListEvents } from '../api/generated'
import { EventBadge } from '../components/EventBadge'
import { EventList } from '../components/EventList'
import { Icon } from '../components/Icon'
import { PageMessage } from '../components/PageMessage'
import { eventPath } from '../constants/routes'

export function Home() {
  const [helpOpen, setHelpOpen] = useState(false)
  const events = useListEvents()
  const active = events.data?.filter((event) => !event.is_finished) ?? []
  const past = events.data?.filter((event) => event.is_finished) ?? []
  const [featured, ...otherEvents] = active

  return (
    <>
      <section className="intro" aria-labelledby="home-title">
        <div className="intro-copy">
          <h1 id="home-title">Explore the city</h1>
          <p>Walk along the marathon</p>
        </div>
        <button
          className="info-button"
          type="button"
          aria-label="How to play"
          aria-expanded={helpOpen}
          aria-controls="how-to-play"
          onClick={() => setHelpOpen(!helpOpen)}
        >i</button>
        <p className="intro-help" id="how-to-play" hidden={!helpOpen}>
          Choose an event, follow its map, and scan the QR codes at each stop to answer questions.
        </p>
      </section>

      {events.isPending && <PageMessage>Loading events…</PageMessage>}
      {events.isError && <PageMessage onRetry={() => void events.refetch()}>We couldn’t load the events.</PageMessage>}
      {events.isSuccess && (
        <section aria-label="Events">
          {featured && (
            <Link className="featured-event" to={eventPath(featured.id)}>
              <div className="featured-event-content">
                <EventBadge />
                <div>
                  <span className="featured-label">Featured event</span>
                  <h2>{featured.name}</h2>
                </div>
                <Icon name="arrow" />
              </div>
            </Link>
          )}
          <EventList title="Open events" events={otherEvents} />
          <EventList title="Previous events" events={past} />
          {!featured && past.length === 0 && <PageMessage>There are no events to explore yet.</PageMessage>}
        </section>
      )}
    </>
  )
}
