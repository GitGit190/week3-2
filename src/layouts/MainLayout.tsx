import { Navigate, Outlet, useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { sessionKey } from './AuthLayout'

export default function MainLayout() {
  const navigate = useNavigate()
  if (!sessionStorage.getItem(sessionKey)) return <Navigate to="/signin" replace />

  function signOut() {
    sessionStorage.removeItem(sessionKey)
    navigate('/signin', { replace: true })
  }

  return (
    <div className="flex min-h-dvh flex-col bg-brand-muted md:flex-row">
      <Sidebar onSignOut={signOut} />
      <main className="min-w-0 flex-1 p-2 md:ml-44 md:p-4 xl:p-6"><Outlet /></main>
    </div>
  )
}

