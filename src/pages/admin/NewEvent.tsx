import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { useCreateAdminEvent } from '../../api/generated'
import { getErrorMessage } from '../../api/errors'
import { AdminPageHeading } from '../../components/admin/AdminPageHeading'
import { EventEditor } from '../../components/admin/EventEditor'
import { ROUTES, adminEventPath } from '../../constants/routes'
import { invalidateEventQueries } from '../../utils/eventQueries'

export function NewEvent() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const create = useCreateAdminEvent({
    mutation: {
      meta: { silent: true },
      onSuccess: (event) => {
        invalidateEventQueries(queryClient, event.id)
        navigate(adminEventPath(event.id), { replace: true })
      },
    },
  })

  return (
    <>
      <Link className="admin-back" to={ROUTES.ADMIN_EVENTS}>All events</Link>
      <AdminPageHeading title="Create event" />
      <EventEditor
        busy={create.isPending}
        error={create.isError ? getErrorMessage(create.error) : undefined}
        onSave={(data) => create.mutate({ data })}
        onCancel={() => navigate(ROUTES.ADMIN_EVENTS)}
      />
    </>
  )
}
