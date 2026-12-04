import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  getGetCardQueryKey,
  getGetEventQueryKey,
  getListEventsQueryKey,
  listEvents,
  useSubmitCardBatch,
  type BatchAnswer,
} from '../api/generated'
import { getErrorMessage, isQuestionTooFar } from '../api/errors'
import { hasGuestAnswerLocation, readGuestAnswers, removeGuestAnswers } from '../utils/guestAnswers'

const BATCH_LIMIT = 50

function guestAnswerCounts() {
  const answers = Object.values(readGuestAnswers())
  const ready = answers.filter(hasGuestAnswerLocation).length
  return { ready, missingLocation: answers.length - ready }
}

export function GuestSync({ busy, setBusy }: { busy: boolean; setBusy: (busy: boolean) => void }) {
  const [counts, setCounts] = useState(guestAnswerCounts)
  const [message, setMessage] = useState('')
  const queryClient = useQueryClient()
  const sync = useSubmitCardBatch({ mutation: { meta: { silent: true } } })

  async function syncGuestAnswers() {
    setBusy(true)
    setMessage('')
    let synced = 0
    let closed = 0
    let locationRejected = false
    let failed = false

    try {
      const events = new Map((await listEvents()).map((event) => [event.id, event]))
      const byEvent = new Map<string, BatchAnswer[]>()
      for (const answer of Object.values(readGuestAnswers())) {
        if (!hasGuestAnswerLocation(answer)) continue
        const { card_id, option_id, coordinates, event_id } = answer
        const group = byEvent.get(event_id) ?? []
        group.push({ card_id, option_id, coordinates })
        byEvent.set(event_id, group)
      }

      for (const [eventId, answers] of byEvent) {
        const event = events.get(eventId)
        if (!event || event.is_finished) {
          closed += answers.length
          continue
        }

        for (let offset = 0; offset < answers.length; offset += BATCH_LIMIT) {
          const submissions = answers.slice(offset, offset + BATCH_LIMIT)
          try {
            const result = await sync.mutateAsync({ data: { submissions } })
            const cardIds = result.results.map((answer) => answer.card_id)
            removeGuestAnswers(cardIds)
            synced += cardIds.length
            for (const cardId of cardIds) {
              void queryClient.invalidateQueries({ queryKey: getGetCardQueryKey(cardId) })
            }
          } catch (error) {
            if (getErrorMessage(error) === 'Event is finished') closed += answers.length - offset
            else if (isQuestionTooFar(error)) locationRejected = true
            else failed = true
            break
          }
        }
        void queryClient.invalidateQueries({ queryKey: getGetEventQueryKey(eventId) })
      }
    } catch {
      failed = true
    } finally {
      void queryClient.invalidateQueries({ queryKey: getListEventsQueryKey() })
      setCounts(guestAnswerCounts())
      setBusy(false)
      const summary = [
        synced > 0 ? 'Guest answers synced.' : '',
        closed > 0 ? 'Answers from finished or unavailable events stayed on this device.' : '',
        locationRejected ? 'Some saved locations were too far from their stops to sync.' : '',
        failed ? 'Some answers couldn’t sync. Try again.' : '',
      ].filter(Boolean)
      setMessage(summary.join(' '))
    }
  }

  if (counts.ready === 0 && counts.missingLocation === 0 && !message) return null
  return (
    <section className="sync-panel" aria-label="Guest answers">
      {counts.ready > 0 && (
        <button className="action action-outline" disabled={busy} type="button" onClick={() => void syncGuestAnswers()}>
          {busy ? 'Syncing…' : 'Sync guest answers'}
        </button>
      )}
      {counts.missingLocation > 0 && (
        <p>Earlier guest answers without a saved location need to be answered again at their stops.</p>
      )}
      {message && <p role="status">{message}</p>}
    </section>
  )
}
