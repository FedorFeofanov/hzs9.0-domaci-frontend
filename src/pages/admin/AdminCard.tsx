import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  getGetAdminCardQrQueryKey,
  getGetAdminEventQueryKey,
  getGetCardQueryKey,
  useCreateAdminCard,
  useDeleteAdminCard,
  useGetAdminEvent,
  useUpdateAdminCard,
  type EventDetailResponse,
  type QuestionCardCreate,
  type QuestionCardResponse,
  type QuestionCardUpdate,
} from '../../api/generated'
import { getErrorMessage } from '../../api/errors'
import { PageMessage } from '../../components/PageMessage'
import { AdminPageHeading } from '../../components/admin/AdminPageHeading'
import { CardEditor } from '../../components/admin/CardEditor'
import { CardQr } from '../../components/admin/CardQr'
import { ConfirmDelete } from '../../components/admin/ConfirmDelete'
import { adminCardPath, adminEventPath, questionPath } from '../../constants/routes'
import { invalidateEventQueries } from '../../utils/eventQueries'

export function AdminCard() {
  const { eventId = '', cardId } = useParams()
  return <CardDetails key={eventId + '/' + (cardId ?? 'new')} eventId={eventId} cardId={cardId} />
}

function CardDetails({ eventId, cardId }: { eventId: string; cardId?: string }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const query = useGetAdminEvent(eventId)
  const [showQr, setShowQr] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const destination = adminEventPath(eventId)

  function cacheCard(card: QuestionCardResponse) {
    queryClient.setQueryData<EventDetailResponse>(getGetAdminEventQueryKey(eventId), (event) => {
      if (!event) return event
      const cards = event.question_cards
      const questionCards = cards.some((item) => item.id === card.id)
        ? cards.map((item) => item.id === card.id ? card : item)
        : [...cards, card]
      return { ...event, question_cards: questionCards }
    })
    invalidateEventQueries(queryClient, eventId)
    void queryClient.invalidateQueries({ queryKey: getGetCardQueryKey(card.id) })
  }

  const create = useCreateAdminCard({
    mutation: {
      meta: { silent: true },
      onSuccess: (card) => {
        cacheCard(card)
        navigate(adminCardPath(eventId, card.id), { replace: true })
      },
    },
  })
  const update = useUpdateAdminCard({
    mutation: {
      meta: { silent: true },
      onSuccess: (card) => {
        cacheCard(card)
        navigate(destination)
      },
    },
  })
  const remove = useDeleteAdminCard({
    mutation: {
      meta: { silent: true },
      onSuccess: (_, { cardId }) => {
        queryClient.setQueryData<EventDetailResponse>(getGetAdminEventQueryKey(eventId), (event) =>
          event && { ...event, question_cards: event.question_cards.filter((card) => card.id !== cardId) },
        )
        navigate(destination, { replace: true })
        invalidateEventQueries(queryClient, eventId)
        queryClient.removeQueries({ queryKey: getGetCardQueryKey(cardId) })
        queryClient.removeQueries({ queryKey: getGetAdminCardQrQueryKey(cardId) })
      },
    },
  })

  const existing = query.data?.question_cards.find((card) => card.id === cardId)

  function save(data: QuestionCardCreate) {
    if (!existing) {
      create.mutate({ eventId, data })
      return
    }

    const changes: QuestionCardUpdate = {}
    if (data.question_text !== existing.question_text) changes.question_text = data.question_text
    if (data.fact_text !== existing.fact_text) changes.fact_text = data.fact_text
    if (data.picture_base64 !== existing.picture_base64) changes.picture_base64 = data.picture_base64
    if (data.coordinates.lat !== existing.coordinates.lat || data.coordinates.lng !== existing.coordinates.lng) {
      changes.coordinates = data.coordinates
    }

    const originalOptions = existing.answer_options.map(({ text, is_correct }) => ({ text, is_correct }))
    if (JSON.stringify(data.options) !== JSON.stringify(originalOptions)) changes.options = data.options

    if (Object.keys(changes).length > 0) update.mutate({ cardId: existing.id, data: changes })
    else navigate(destination)
  }

  if (query.isError && !query.data) {
    return <PageMessage onRetry={() => void query.refetch()}>We couldn’t load this event.</PageMessage>
  }
  if (!query.data) return <PageMessage>Loading event…</PageMessage>

  return (
    <>
      <Link className="admin-back" to={destination}>{query.data.name}</Link>
      {cardId && !existing ? <PageMessage>This question card no longer exists in this event.</PageMessage> : (
        <>
          <AdminPageHeading title={existing ? 'Edit question card' : 'Create question card'}>
            {existing && <Link className="action action-outline" to={questionPath(existing.id)}>View public question</Link>}
          </AdminPageHeading>
          <CardEditor
            initial={existing}
            eventCards={query.data.question_cards}
            busy={create.isPending || update.isPending}
            error={create.isError || update.isError ? getErrorMessage(create.error ?? update.error) : undefined}
            onSave={save}
            onCancel={() => navigate(destination)}
          />
          {existing && (
            <>
              <section className="admin-section" aria-labelledby="card-qr-heading">
                <div className="admin-section-heading">
                  <h2 id="card-qr-heading">Question QR code</h2>
                  <button className="action action-outline" type="button" aria-expanded={showQr}
                    onClick={() => setShowQr(!showQr)}>{showQr ? 'Hide QR code' : 'Show QR code'}</button>
                </div>
                {showQr && <CardQr cardId={existing.id} />}
              </section>
              <div className="admin-delete-zone">
                <button className="action action-delete-outline" type="button" onClick={() => setDeleting(true)}>
                  Delete question card
                </button>
              </div>
              {deleting && (
                <ConfirmDelete
                  title="Delete question card?"
                  description="The card and its submitted answers will be permanently deleted."
                  busy={remove.isPending}
                  error={remove.isError ? getErrorMessage(remove.error) : undefined}
                  onCancel={() => { remove.reset(); setDeleting(false) }}
                  onConfirm={() => remove.mutate({ cardId: existing.id })}
                />
              )}
            </>
          )}
        </>
      )}
    </>
  )
}
