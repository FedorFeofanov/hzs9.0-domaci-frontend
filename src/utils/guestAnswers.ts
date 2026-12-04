import type { BatchAnswer, SubmitAnswerResponse } from '../api/generated'

const KEY = 'zevaki_guest_answers'

type GuestAnswer = BatchAnswer & SubmitAnswerResponse

export function readGuestAnswers(): Record<string, GuestAnswer> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {}
  } catch {
    return {}
  }
}

export function rememberGuestAnswer(cardId: string, optionId: string, result: SubmitAnswerResponse) {
  const answers = readGuestAnswers()
  answers[cardId] = { card_id: cardId, option_id: optionId, ...result }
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
