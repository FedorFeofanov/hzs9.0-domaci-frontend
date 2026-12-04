import { isAxiosError } from 'axios'

export function isQuestionTooFar(error: unknown) {
  return isAxiosError(error) && error.response?.status === 403
    && error.response.data?.detail === 'You must be closer to the question card'
}

export function getErrorMessage(error: unknown): string {
  if (!isAxiosError(error)) return 'Something is wrong'
  if (!error.response) return 'No connection'

  const detail = error.response.data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) return detail.map((d) => d.msg).join(', ')
  return 'Something is wrong'
}