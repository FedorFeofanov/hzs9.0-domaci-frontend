import type { QueryClient } from '@tanstack/react-query'
import {
  getGetAdminEventQueryKey,
  getGetEventQueryKey,
  getListAdminEventsQueryKey,
  getListEventsQueryKey,
} from '../api/generated'

export function invalidateEventQueries(client: QueryClient, eventId: string) {
  void client.invalidateQueries({ queryKey: getListAdminEventsQueryKey() })
  void client.invalidateQueries({ queryKey: getGetAdminEventQueryKey(eventId) })
  void client.invalidateQueries({ queryKey: getListEventsQueryKey() })
  void client.invalidateQueries({ queryKey: getGetEventQueryKey(eventId) })
}
