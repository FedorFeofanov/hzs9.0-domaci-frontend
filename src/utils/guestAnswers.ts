import type { BatchAnswer, SubmitAnswerResponse } from '../api/generated'
import { isPlayerCoordinates } from './playerLocation'

const KEY = 'zevaki_guest_answers'

type LocatedGuestAnswer = BatchAnswer & SubmitAnswerResponse
type GuestAnswer = Omit<LocatedGuestAnswer, 'coordinates'> & Partial<Pick<BatchAnswer, 'coordinates'>>

export function readGuestAnswers(): Record<string, GuestAnswer> {
  try {
    const answers = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return answers && typeof answers === 'object' && !Array.isArray(answers) ? answers : {}
  } catch {
    return {}
  }
}

export function hasGuestAnswerLocation(answer: GuestAnswer | undefined): answer is LocatedGuestAnswer {
  return isPlayerCoordinates(answer?.coordinates)
}

export function rememberGuestAnswer(answer: BatchAnswer, result: SubmitAnswerResponse) {
  const answers = readGuestAnswers()
  answers[answer.card_id] = { ...answer, ...result }
  saveGuestAnswers(answers)
}

export function removeGuestAnswers(cardIds: string[]) {
  const answers = readGuestAnswers()
  for (const cardId of cardIds) delete answers[cardId]
  saveGuestAnswers(answers)
}

function saveGuestAnswers(answers: Record<string, GuestAnswer>) {
  try {
    localStorage.setItem(KEY, JSON.stringify(answers))
  } catch {
    // Quiz feedback still works when browser storage is unavailable.
  }
}
