import { useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import {
  getGetCardQueryKey,
  getGetEventQueryKey,
  getListEventsQueryKey,
  useGetCard,
  useSubmitCard,
  type PublicQuestionCard,
} from '../api/generated'
import { getErrorMessage } from '../api/errors'
import { PageMessage } from '../components/PageMessage'
import { eventPath } from '../constants/routes'
import { readGuestAnswers, rememberGuestAnswer } from '../utils/guestAnswers'
import { imageSource } from '../utils/image'
import { tokenStorage } from '../utils/token'

export function Question() {
  const { cardId = '' } = useParams()
  return <QuestionCard key={cardId} cardId={cardId} />
}

function QuestionCard({ cardId }: { cardId: string }) {
  const signedIn = Boolean(tokenStorage.get())
  const queryClient = useQueryClient()
  const query = useGetCard(cardId)
  const guestAnswer = signedIn ? undefined : readGuestAnswers()[cardId]
  const submit = useSubmitCard({
    mutation: {
      onSuccess: (result, { cardId, data }) => {
        if (!signedIn) rememberGuestAnswer(cardId, data.option_id, result)

        queryClient.setQueryData<PublicQuestionCard>(getGetCardQueryKey(cardId), (card) =>
          card && { ...card, already_answered: true, is_correct: result.is_correct },
        )
        void queryClient.invalidateQueries({ queryKey: getGetEventQueryKey(result.event_id) })
        void queryClient.invalidateQueries({ queryKey: getListEventsQueryKey() })
      },
      onError: () => {
        void queryClient.invalidateQueries({ queryKey: getGetCardQueryKey(cardId) })
      },
    },
  })

  if (query.isError && !query.data) {
    return <PageMessage onRetry={() => void query.refetch()}>We couldn’t load this question.</PageMessage>
  }
  if (!query.data) return <PageMessage>Loading question…</PageMessage>

  const card = query.data
  const result = submit.data ?? guestAnswer
  const selectedId = submit.data ? submit.variables?.data.option_id : guestAnswer?.option_id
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
                onClick={() => submit.mutate({ cardId, data: { option_id: option.id } })}
              >
                {option.text}
                {right && <span className="answer-label">Correct answer</span>}
                {wrong && <span className="answer-label">Your answer</span>}
              </button>
            )
          })}
        </div>

        <div className="quiz-feedback" role="status">
          {submit.isPending && <p>Checking your answer…</p>}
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
