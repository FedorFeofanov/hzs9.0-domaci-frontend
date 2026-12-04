import { generatePath, redirect, type RouteObject } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { PageMessage } from '../components/PageMessage'

export const ROUTES = {
  HOME: '/',
  EVENT: '/events/:eventId',
  QUESTION: '/quiz/:cardId',
  PROFILE: '/profile',
  ADMIN: '/admin',
  ADMIN_EVENTS: '/admin/events',
  ADMIN_NEW_EVENT: '/admin/events/new',
  ADMIN_EVENT: '/admin/events/:eventId',
  ADMIN_NEW_CARD: '/admin/events/:eventId/cards/new',
  ADMIN_CARD: '/admin/events/:eventId/cards/:cardId',
  ADMIN_ACCOUNTS: '/admin/accounts',
} as const

export const eventPath = (eventId: string) => generatePath(ROUTES.EVENT, { eventId })
export const questionPath = (cardId: string) => generatePath(ROUTES.QUESTION, { cardId })
export const adminEventPath = (eventId: string) => generatePath(ROUTES.ADMIN_EVENT, { eventId })
export const adminNewCardPath = (eventId: string) => generatePath(ROUTES.ADMIN_NEW_CARD, { eventId })
export const adminCardPath = (eventId: string, cardId: string) => generatePath(ROUTES.ADMIN_CARD, { eventId, cardId })

export const routes: RouteObject[] = [
  {
    path: ROUTES.HOME,
    Component: Layout,
    HydrateFallback: PageMessage,
    children: [
      { index: true, lazy: async () => ({ Component: (await import('../pages/Home')).Home }) },
      { path: ROUTES.EVENT, lazy: async () => ({ Component: (await import('../pages/Event')).Event }) },
      { path: ROUTES.QUESTION, lazy: async () => ({ Component: (await import('../pages/Question')).Question }) },
      { path: ROUTES.PROFILE, lazy: async () => ({ Component: (await import('../pages/Profile')).Profile }) },
      {
        path: ROUTES.ADMIN,
        lazy: async () => ({ Component: (await import('../components/admin/AdminLayout')).AdminLayout }),
        children: [
          { index: true, loader: () => redirect(ROUTES.ADMIN_EVENTS) },
          { path: ROUTES.ADMIN_EVENTS, lazy: async () => ({ Component: (await import('../pages/admin/AdminEvents')).AdminEvents }) },
          { path: ROUTES.ADMIN_NEW_EVENT, lazy: async () => ({ Component: (await import('../pages/admin/NewEvent')).NewEvent }) },
          { path: ROUTES.ADMIN_EVENT, lazy: async () => ({ Component: (await import('../pages/admin/AdminEvent')).AdminEvent }) },
          { path: ROUTES.ADMIN_NEW_CARD, lazy: async () => ({ Component: (await import('../pages/admin/AdminCard')).AdminCard }) },
          { path: ROUTES.ADMIN_CARD, lazy: async () => ({ Component: (await import('../pages/admin/AdminCard')).AdminCard }) },
          { path: ROUTES.ADMIN_ACCOUNTS, lazy: async () => ({ Component: (await import('../pages/admin/AdminAccounts')).AdminAccounts }) },
        ],
      },
    ],
  },
]
