import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import {
  getCard,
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
  const cardQueryKey = getGetCardQueryKey(cardId)
  const query = useGetCard<PublicQuestionCard, Error>(cardId, {
    query: {
      gcTime: 0,
      refetchOnMount: 'always',
      meta: { silent: true },
      queryFn: async ({ signal }) => {
        const { lat, lng } = await requestPlayerLocation()
        signal.throwIfAborted()
        return getCard(cardId, {
          headers: {
            'X-User-Latitude': String(lat),
            'X-User-Longitude': String(lng),
          },
        }, signal)
      },
    },
  })
  const savedGuestAnswer = signedIn ? undefined : readGuestAnswers()[cardId]
  const guestAnswer = hasGuestAnswerLocation(savedGuestAnswer) ? savedGuestAnswer : undefined
  const submit = useMutation({
    meta: { silent: true },
    mutationFn: async (optionId: string) => {
      const coordinates = await requestPlayerLocation()
      if (tokenStorage.get() !== sessionToken) throw new PlayerLocationError('Your session changed. Reopen the question to continue.')
      const data = { option_id: optionId, coordinates }
      const result = await submitCard(cardId, data)
      if (!signedIn) rememberGuestAnswer({ card_id: cardId, ...data }, result)
      else removeGuestAnswers([cardId])
      return result
    },
    onSuccess: (result) => {
      queryClient.setQueryData<PublicQuestionCard>(cardQueryKey, (card) =>
        card && { ...card, already_answered: true, is_correct: result.is_correct },
      )
      void queryClient.invalidateQueries({ queryKey: getGetEventQueryKey(result.event_id) })
      void queryClient.invalidateQueries({ queryKey: getListEventsQueryKey() })
    },
  })

  if (query.isFetching) return <PageMessage>Checking your location…</PageMessage>
  if (query.isError || isQuestionTooFar(submit.error)) {
    const error = query.error ?? submit.error
    const message = error instanceof PlayerLocationError ? error.message
      : isQuestionTooFar(error) ? 'Move closer to this stop to play.'
        : 'We couldn’t load this question.'
    return <PageMessage onRetry={() => { submit.reset(); void query.refetch() }}>{message}</PageMessage>
  }
  if (!query.data) return <PageMessage>Loading question…</PageMessage>

  const card = query.data
  const result = submit.data ?? guestAnswer
  const selectedId = submit.data ? submit.variables : guestAnswer?.option_id
  const answered = card.already_answered || Boolean(result)
  const correct = result?.is_correct ?? card.is_correct
  const finished = card.is_finished || getErrorMessage(submit.error) === 'Event is finished'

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
            const right = result?.correct_option_id === option.id
            const wrong = !right && option.id === selectedId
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
          {submit.isPending && <p>Checking your location and answer…</p>}
          {submit.isError && !finished && (
            <p>{submit.error instanceof PlayerLocationError ? submit.error.message : getErrorMessage(submit.error)}</p>
          )}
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
