import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import AuthLayout from './layouts/AuthLayout'

const MainLayout = lazy(() => import('./layouts/MainLayout'))
const pages = {
  SignIn: lazy(() => import('./pages/SignIn')),
  SignUp: lazy(() => import('./pages/SignUp')),
  Products: lazy(() => import('./pages/product/Products')),
  Users: lazy(() => import('./pages/user/Users')),
  Posts: lazy(() => import('./pages/post/Posts')),
}

const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      { path: 'signin', element: <pages.SignIn /> },
      { path: 'signup', element: <pages.SignUp /> },
      { path: 'login', element: <Navigate to="/signin" replace /> },
    ],
  },
  {
    element: <MainLayout />,
    children: [
      { path: 'products', element: <pages.Products /> },
      { path: 'users', element: <pages.Users /> },
      { path: 'posts', element: <pages.Posts /> },
    ],
  },
  { index: true, element: <Navigate to="/products" replace /> },
  { path: '*', element: <Navigate to="/" replace /> },
])

export default function App() {
  return (
    <Suspense fallback={<div role="status" className="border border-brand rounded-full animate-spin"></div>}>
      <RouterProvider router={router} />
    </Suspense>
  )
}
