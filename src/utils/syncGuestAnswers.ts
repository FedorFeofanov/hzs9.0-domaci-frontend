import type { QueryClient } from '@tanstack/react-query'
import {
  getGetCardQueryKey,
  getGetEventQueryKey,
  submitCardBatch,
} from '../api/generated'
import { hasGuestAnswerLocation, readGuestAnswers, removeGuestAnswers } from './guestAnswers'

const BATCH_LIMIT = 50

export async function syncGuestEventAnswers(queryClient: QueryClient, eventId: string) {
  const answers = Object.values(readGuestAnswers())
    .filter(hasGuestAnswerLocation)
    .filter((answer) => answer.event_id === eventId)
    .map(({ card_id, option_id, coordinates }) => ({ card_id, option_id, coordinates }))

  if (answers.length === 0) return { ok: true } as const

  try {
    for (let offset = 0; offset < answers.length; offset += BATCH_LIMIT) {
      const submissions = answers.slice(offset, offset + BATCH_LIMIT)
      const result = await submitCardBatch({ submissions })
      const cardIds = result.results.map((answer) => answer.card_id)
      removeGuestAnswers(cardIds)
      for (const cardId of cardIds) {
        void queryClient.invalidateQueries({ queryKey: getGetCardQueryKey(cardId) })
      }
    }
    return { ok: true } as const
  } catch (error) {
    return { ok: false, error } as const
  } finally {
    void queryClient.invalidateQueries({ queryKey: getGetEventQueryKey(eventId) })
  }
}
