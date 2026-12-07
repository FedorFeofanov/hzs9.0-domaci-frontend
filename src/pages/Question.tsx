import { useEffect, useId } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  getGetCardQueryKey,
  getGetEventQueryKey,
  getListEventsQueryKey,
  submitCard,
  useGetCard,
  type PublicQuestionCard,
} from '../api/generated'
import { getErrorMessage, isQuestionTooFar } from '../api/errors'
import { PageMessage } from '../components/PageMessage'
import { eventPath } from '../constants/routes'
import {
  hasGuestAnswerLocation,
  readGuestAnswers,
  rememberGuestAnswer,
  removeGuestAnswers,
} from '../utils/guestAnswers'
import { imageSource } from '../utils/image'
import { PlayerLocationError, requestPlayerLocation } from '../utils/playerLocation'
import { tokenStorage } from '../utils/token'

export function Question() {
  const { cardId = '' } = useParams()
  return <QuestionCard key={cardId} cardId={cardId} />
}

function QuestionCard({ cardId }: { cardId: string }) {
  const sessionToken = tokenStorage.get()
  const signedIn = Boolean(sessionToken)
  const queryClient = useQueryClient()
  const query = useGetCard(cardId)
  const locationToastId = useId()
  const savedGuestAnswer = signedIn ? undefined : readGuestAnswers()[cardId]
  const guestAnswer = hasGuestAnswerLocation(savedGuestAnswer) ? savedGuestAnswer : undefined
  const submit = useMutation({
    meta: { silent: true },
    mutationFn: async (optionId: string) => {
      const coordinates = await requestPlayerLocation()
      if (tokenStorage.get() !== sessionToken) {
        throw new PlayerLocationError('Your session changed. Reopen the question to continue.')
      }
      const data = { option_id: optionId, coordinates }
      const result = await submitCard(cardId, data)
      if (!signedIn) rememberGuestAnswer({ card_id: cardId, ...data }, result)
      else removeGuestAnswers([cardId])
      return {
        ...result,
        selected_option_id: result.selected_option_id === undefined ? optionId : result.selected_option_id,
      }
    },
    onSuccess: (result) => {
      if (tokenStorage.get() !== sessionToken) return
      queryClient.setQueryData<PublicQuestionCard>(getGetCardQueryKey(cardId), (card) =>
        card && {
          ...card,
          already_answered: true,
          is_correct: result.is_correct,
          selected_option_id: result.selected_option_id,
          correct_option_id: result.correct_option_id,
        },
      )
      void queryClient.invalidateQueries({ queryKey: getGetEventQueryKey(result.event_id) })
      void queryClient.invalidateQueries({ queryKey: getListEventsQueryKey() })
    },
  })

  const tooFar = isQuestionTooFar(submit.error)
  useEffect(() => {
    if (submit.isPending) {
      toast.loading('Checking your location and answer…', { id: locationToastId })
    } else if (tooFar) {
      toast.error('Move closer to this stop to submit your answer.', { id: locationToastId })
    } else {
      toast.dismiss(locationToastId)
    }
  }, [locationToastId, submit.isPending, tooFar])

  useEffect(() => () => { toast.dismiss(locationToastId) }, [locationToastId])

  if (query.isError && !query.data) {
    return <PageMessage onRetry={() => void query.refetch()}>We couldn’t load this question.</PageMessage>
  }
  if (!query.data) return <PageMessage>Loading question…</PageMessage>

  const card = query.data
  const result = submit.data ?? guestAnswer
  const selectedId = submit.data ? submit.data.selected_option_id : guestAnswer?.option_id ?? card.selected_option_id
  const correctId = result?.correct_option_id ?? card.correct_option_id
  const answered = card.already_answered || Boolean(result)
  const correct = result?.is_correct ?? card.is_correct
  const finished = card.is_finished || getErrorMessage(submit.error) === 'Event is finished'
  const submissionError = submit.error instanceof PlayerLocationError ? submit.error.message
    : getErrorMessage(submit.error)

  return (
    <article className="question-page">
      <section className="question-context" aria-label="About this stop">
        {card.picture_base64 && <img className="question-image" src={imageSource(card.picture_base64)} alt="" />}
        <p>{card.fact_text}</p>
      </section>

      <section className="quiz" aria-labelledby="question-title">
        <h1 id="question-title">{card.question_text}</h1>
        <div className="answer-grid">
          {card.options.map((option) => {
            const right = answered && option.id === correctId
            const wrong = answered && correct === false && !right && option.id === selectedId
            return (
              <button
                key={option.id}
                type="button"
                className={'answer-tile' + (right ? ' answer-right' : wrong ? ' answer-wrong' : '')}
                disabled={finished || answered || submit.isPending}
                onClick={() => submit.mutate(option.id)}
              >
                {option.text}
                {right && <span className="answer-label">Correct answer</span>}
                {wrong && <span className="answer-label">Your answer</span>}
              </button>
            )
          })}
        </div>

        <div className="quiz-feedback" role="status">
          {submit.isError && !finished && !tooFar && <p>{submissionError}</p>}
          {answered && <p className={correct ? 'text-success' : ''}>{correct ? 'Correct!' : 'Incorrect answer.'}</p>}
          {finished && <p>This event has finished.</p>}
        </div>
        {answered || finished ? (
          <Link className="action action-green continue-link" to={eventPath(card.event_id)}>
            {finished ? 'Back to event' : 'Continue playing'}
          </Link>
        ) : (
          <button className="action action-green continue-link" type="button" disabled>
            Continue playing
          </button>
        )}
      </section>
    </article>
  )
}
