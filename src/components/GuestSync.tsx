import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  getGetCardQueryKey,
  getGetEventQueryKey,
  getListEventsQueryKey,
  listEvents,
  useSubmitCardBatch,
} from '../api/generated'
import { getErrorMessage } from '../api/errors'
import { readGuestAnswers, removeGuestAnswers } from '../utils/guestAnswers'

const BATCH_LIMIT = 50

export function GuestSync({ busy, setBusy }: { busy: boolean; setBusy: (busy: boolean) => void }) {
  const [pending, setPending] = useState(() => Object.keys(readGuestAnswers()).length)
  const [message, setMessage] = useState('')
  const queryClient = useQueryClient()
  const sync = useSubmitCardBatch({ mutation: { meta: { silent: true } } })

  async function syncGuestAnswers() {
    setBusy(true)
    setMessage('')
    let synced = 0
    let closed = 0
    let failed = false

    try {
      const events = new Map((await listEvents()).map((event) => [event.id, event]))
      const guestAnswers = Object.values(readGuestAnswers())
      const byEvent = new Map<string, typeof guestAnswers>()
      for (const answer of guestAnswers) {
        const group = byEvent.get(answer.event_id) ?? []
        group.push(answer)
        byEvent.set(answer.event_id, group)
      }

      for (const [eventId, answers] of byEvent) {
        const event = events.get(eventId)
        if (!event || event.is_finished) {
          closed += answers.length
          continue
        }

        for (let offset = 0; offset < answers.length; offset += BATCH_LIMIT) {
          const submissions = answers.slice(offset, offset + BATCH_LIMIT)
            .map(({ card_id, option_id }) => ({ card_id, option_id }))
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
      setPending(Object.keys(readGuestAnswers()).length)
      setBusy(false)
      const summary = [
        synced > 0 ? 'Guest answers synced.' : '',
        closed > 0 ? 'Answers from finished or unavailable events stayed on this device.' : '',
        failed ? 'Some answers couldn’t sync. Try again.' : '',
      ].filter(Boolean)
      setMessage(summary.join(' '))
    }
  }

  if (pending === 0 && !message) return null
  return (
    <section className="sync-panel" aria-label="Guest answers">
      {pending > 0 && (
        <button className="action action-outline" disabled={busy} type="button" onClick={() => void syncGuestAnswers()}>
          {busy ? 'Syncing…' : 'Sync guest answers'}
        </button>
      )}
      {message && <p role="status">{message}</p>}
    </section>
  )
}
