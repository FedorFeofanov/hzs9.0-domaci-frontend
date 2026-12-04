import { generatePath, type RouteObject } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { PageMessage } from '../components/PageMessage'

export const ROUTES = {
  HOME: '/',
  EVENT: '/events/:eventId',
  QUESTION: '/quiz/:cardId',
  PROFILE: '/profile',
} as const

export const eventPath = (eventId: string) => generatePath(ROUTES.EVENT, { eventId })
export const questionPath = (cardId: string) => generatePath(ROUTES.QUESTION, { cardId })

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
    ],
  },
]
