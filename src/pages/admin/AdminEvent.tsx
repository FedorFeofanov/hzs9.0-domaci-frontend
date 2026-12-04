import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  getGetAdminCardQrQueryKey,
  getGetAdminEventQueryKey,
  getGetCardQueryKey,
  getGetEventQueryKey,
  getListAdminEventsQueryKey,
  getListEventsQueryKey,
  getListMyRewardsQueryKey,
  useDeleteAdminEvent,
  useGetAdminEvent,
  useUpdateAdminEvent,
  type EventCreate,
  type EventUpdate,
} from '../../api/generated'
import { getErrorMessage } from '../../api/errors'
import { EventBadge } from '../../components/EventBadge'
import { PageMessage } from '../../components/PageMessage'
import { AdminPageHeading } from '../../components/admin/AdminPageHeading'
import { ConfirmDelete } from '../../components/admin/ConfirmDelete'
import { EventEditor } from '../../components/admin/EventEditor'
import { ROUTES, adminCardPath, adminNewCardPath, eventPath } from '../../constants/routes'
import { invalidateEventQueries } from '../../utils/eventQueries'

export function AdminEvent() {
  const { eventId = '' } = useParams()
  return <EventDetails key={eventId} eventId={eventId} />
}

function EventDetails({ eventId }: { eventId: string }) {
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const query = useGetAdminEvent(eventId)
  const update = useUpdateAdminEvent({
    mutation: {
      meta: { silent: true },
      onSuccess: (event) => {
        setEditing(false)
        queryClient.setQueryData(getGetAdminEventQueryKey(eventId), (previous: typeof query.data) =>
          previous && { ...previous, ...event },
        )
        invalidateEventQueries(queryClient, eventId)
        void queryClient.invalidateQueries({ queryKey: getListMyRewardsQueryKey() })
      },
    },
  })
  const remove = useDeleteAdminEvent({
    mutation: {
      meta: { silent: true },
      onSuccess: () => {
        navigate(ROUTES.ADMIN_EVENTS, { replace: true })
        queryClient.removeQueries({ queryKey: getGetAdminEventQueryKey(eventId) })
        queryClient.removeQueries({ queryKey: getGetEventQueryKey(eventId) })
        for (const card of query.data?.question_cards ?? []) {
          queryClient.removeQueries({ queryKey: getGetCardQueryKey(card.id) })
          queryClient.removeQueries({ queryKey: getGetAdminCardQrQueryKey(card.id) })
        }
        void queryClient.invalidateQueries({ queryKey: getListAdminEventsQueryKey() })
        void queryClient.invalidateQueries({ queryKey: getListEventsQueryKey() })
        void queryClient.invalidateQueries({ queryKey: getListMyRewardsQueryKey() })
      },
    },
  })

  function save(data: EventCreate, finished: boolean) {
    const current = query.data
    if (!current) return
    const changes: EventUpdate = {}
    if (data.name !== current.name) changes.name = data.name
    if (data.prize_name !== current.prize_name) changes.prize_name = data.prize_name
    if (data.badge_image_base64 !== current.badge_image_base64) changes.badge_image_base64 = data.badge_image_base64
    if (finished !== current.is_finished) changes.is_finished = finished

    if (Object.keys(changes).length > 0) update.mutate({ eventId, data: changes })
    else setEditing(false)
  }

  const event = query.data
  if (!event) {
    return (
      <>
        <Link className="admin-back" to={ROUTES.ADMIN_EVENTS}>All events</Link>
        {query.isError
          ? <PageMessage onRetry={() => void query.refetch()}>We couldn’t load this event.</PageMessage>
          : <PageMessage>Loading event…</PageMessage>}
      </>
    )
  }

  return (
    <>
      <Link className="admin-back" to={ROUTES.ADMIN_EVENTS}>All events</Link>
      <AdminPageHeading title={event.name}>
        <Link className="action action-outline" to={eventPath(event.id)}>View public event</Link>
        {!editing && <button className="action action-outline" type="button" onClick={() => setEditing(true)}>Edit event</button>}
      </AdminPageHeading>

      {editing ? (
        <EventEditor
          initial={event}
          busy={update.isPending}
          error={update.isError ? getErrorMessage(update.error) : undefined}
          onSave={save}
          onCancel={() => { update.reset(); setEditing(false) }}
        />
      ) : (
        <div className="admin-event-summary">
          <EventBadge image={event.badge_image_base64} />
          <div>
            <p>{event.prize_name}</p>
            <p className={event.is_finished ? 'admin-meta' : 'admin-is-open'}>{event.is_finished ? 'Finished' : 'Open for submissions'}</p>
          </div>
        </div>
      )}

      <section className="admin-section" aria-labelledby="event-cards">
        <div className="admin-section-heading">
          <h2 id="event-cards">Question cards</h2>
          <Link className="action action-primary" to={adminNewCardPath(event.id)}>Add question card</Link>
        </div>
        {event.question_cards.length === 0 && <PageMessage>No question cards yet.</PageMessage>}
        <ul className="admin-records">
          {event.question_cards.map((card) => (
            <li key={card.id}>
              <Link className="admin-record admin-record-link" to={adminCardPath(event.id, card.id)}>
                <span className="admin-record-copy">
                  <strong>{card.question_text}</strong>
                  <span>{card.coordinates.lat.toFixed(5)}, {card.coordinates.lng.toFixed(5)}</span>
                </span>
                <span className="admin-meta">{card.answer_options.length} answers</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="admin-delete-zone">
        <button className="action action-delete-outline" type="button" onClick={() => setDeleting(true)}>Delete event</button>
      </div>
      {deleting && (
        <ConfirmDelete
          title="Delete event?"
          description={'“' + event.name + '”, its question cards, answers, and claimed rewards will be permanently deleted.'}
          busy={remove.isPending}
          error={remove.isError ? getErrorMessage(remove.error) : undefined}
          onCancel={() => { remove.reset(); setDeleting(false) }}
          onConfirm={() => remove.mutate({ eventId })}
        />
      )}
    </>
  )
}
