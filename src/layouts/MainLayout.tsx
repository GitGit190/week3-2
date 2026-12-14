import { Navigate, Outlet } from 'react-router-dom'
import Sidebar from '@/components/Sidebar'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { logout, selectIsAuthenticated } from '@/store/slices/authSlice'

export default function MainLayout() {
  const dispatch = useAppDispatch()
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  if (!isAuthenticated) return <Navigate to="/signin" replace />

  return (
    <div className="flex min-h-dvh flex-col bg-brand-muted md:flex-row">
      <Sidebar onSignOut={() => dispatch(logout())} />
      <main className="min-w-0 flex-1 p-2 md:ms-44 md:p-4 xl:p-6"><Outlet /></main>
    </div>
  )
}
