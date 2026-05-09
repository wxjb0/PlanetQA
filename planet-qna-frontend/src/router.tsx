import { Suspense, lazy } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import PrivateRoute from '@/components/layout/PrivateRoute'

const HomePage = lazy(() => import('@/pages/home'))
const LoginPage = lazy(() => import('@/pages/login'))
const RegisterPage = lazy(() => import('@/pages/register'))
const PublishPage = lazy(() => import('@/pages/publish'))
const QuestionPage = lazy(() => import('@/pages/question'))
const UserPage = lazy(() => import('@/pages/user'))
const AdminPage = lazy(() => import('@/pages/admin'))
const NotFoundPage = lazy(() => import('@/pages/404'))

const SuspenseWrapper = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<div className="text-center text-text-secondary py-12">加载中...</div>}>
    {children}
  </Suspense>
)

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <SuspenseWrapper><HomePage /></SuspenseWrapper> },
      { path: 'login', element: <SuspenseWrapper><LoginPage /></SuspenseWrapper> },
      { path: 'register', element: <SuspenseWrapper><RegisterPage /></SuspenseWrapper> },
      { path: 'question/:id', element: <SuspenseWrapper><QuestionPage /></SuspenseWrapper> },
      {
        path: 'publish',
        element: <SuspenseWrapper><PrivateRoute><PublishPage /></PrivateRoute></SuspenseWrapper>,
      },
      {
        path: 'user',
        element: <SuspenseWrapper><PrivateRoute><UserPage /></PrivateRoute></SuspenseWrapper>,
      },
      {
        path: 'admin',
        element: <SuspenseWrapper><PrivateRoute><AdminPage /></PrivateRoute></SuspenseWrapper>,
      },
      { path: '*', element: <SuspenseWrapper><NotFoundPage /></SuspenseWrapper> },
    ],
  },
])

export default router
