import { useMemo, type CSSProperties } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import {
  getGetEventQueryKey,
  getListEventsQueryKey,
  getListMyRewardsQueryKey,
  useClaimEventPrize,
  useGetEvent,
} from '../api/generated'
import { EventBadge } from '../components/EventBadge'
import { EventMap } from '../components/EventMap'
import { PageMessage } from '../components/PageMessage'
import { ROUTES, eventPath } from '../constants/routes'
import { hasGuestAnswerLocation, readGuestAnswers } from '../utils/guestAnswers'
import { tokenStorage } from '../utils/token'

export function Event() {
  const { eventId = '' } = useParams()
  return <EventDetail key={eventId} eventId={eventId} />
}

function EventDetail({ eventId }: { eventId: string }) {
  const signedIn = Boolean(tokenStorage.get())
  const queryClient = useQueryClient()
  const event = useGetEvent(eventId)
  const claim = useClaimEventPrize({
    mutation: {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: getGetEventQueryKey(eventId) })
        void queryClient.invalidateQueries({ queryKey: getListEventsQueryKey() })
        void queryClient.invalidateQueries({ queryKey: getListMyRewardsQueryKey() })
      },
    },
  })
  const eventPins = event.data?.pins
  const pins = useMemo(() => {
    if (!eventPins || signedIn) return eventPins
    const guestAnswers = readGuestAnswers()
    return eventPins.map((pin) => {
      const answer = guestAnswers[pin.id]
      return hasGuestAnswerLocation(answer) ? { ...pin, is_answered: true, is_correct: answer.is_correct } : pin
    })
  }, [eventPins, signedIn])

  if (event.isError) {
    return <PageMessage onRetry={() => void event.refetch()}>We couldn’t load this event.</PageMessage>
  }
  if (!event.data || !pins) return <PageMessage>Loading event…</PageMessage>

  const { header, progress } = event.data
  const total = progress.total_cards_count
  const answered = Math.min(total, signedIn ? progress.answered_count : pins.filter((pin) => pin.is_answered).length)
  const remaining = total - answered
  const completed = progress.is_completed || Boolean(claim.data)
  const canClaim = !header.is_finished && !completed && total > 0 && remaining === 0
  const claimLabel = completed ? 'Reward claimed'
    : claim.isPending ? 'Claiming…'
      : 'Claim ' + (header.prize_name || 'reward')
  const progressText = header.is_finished ? 'Event finished'
    : total === 0 ? 'Questions are coming soon'
      : remaining === 1 ? '1 question left before reward'
        : remaining + ' questions left before reward'

  return (
    <article className="event-page">
      <header className="page-heading">
        <h1>{header.name}</h1>
        <p>{header.is_finished
          ? 'This event has finished. You can still explore its stops.'
          : 'Scan the QR codes at each stop to answer questions and earn a reward.'}</p>
      </header>

      {pins.length > 0 && <EventMap key={header.id} pins={pins} isFinished={header.is_finished} />}

      <section className="event-progress" aria-label="Event progress">
        {completed || claim.isPending || (canClaim && signedIn) ? (
          <button className="action action-green claim-progress" type="button" disabled={completed || claim.isPending}
            onClick={() => claim.mutate({ eventId })}>
            {claimLabel}
          </button>
        ) : canClaim ? (
          <Link
            className="action action-green claim-progress"
            to={{ pathname: ROUTES.PROFILE, search: new URLSearchParams({ next: eventPath(eventId) }).toString() }}
          >
            Sign in to claim your reward
          </Link>
        ) : total > 0 ? (
          <div
            className="progress-track"
            role="progressbar"
            aria-label="Questions answered"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={answered}
            aria-valuetext={progressText}
            style={{ '--progress-fill': (answered / total) * 100 + '%' } as CSSProperties}
          >
            <p className="progress-track-label">{progressText}</p>
          </div>
        ) : (
          <p className="progress-empty">{progressText}</p>
        )}

        {claim.data && (
          <div className="claimed-reward" role="status">
            <EventBadge image={claim.data.badge_image_base64} />
            <p>{claim.data.prize_name}</p>
          </div>
        )}
      </section>
    </article>
  )
}
