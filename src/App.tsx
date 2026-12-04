import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { ROUTES } from './constants/routes'
import { Login } from './pages/Login'
import { Home } from './pages/Home'

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { path: ROUTES.LOGIN, element: <Login /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: ROUTES.HOME, element: <Home /> },
          // сюда закрытые страницы
        ],
      },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}