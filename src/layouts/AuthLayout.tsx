import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import woman from '../assets/woman 1.png'

export const sessionKey = 'dummyjson-session'

export default function AuthLayout() {
  const { pathname } = useLocation()
  if (sessionStorage.getItem(sessionKey)) return <Navigate to="/products" replace />

  return (
    <main className="grid min-h-dvh place-items-center bg-surface-muted px-5 py-8 sm:px-10">
      <div className="grid w-full max-w-[1120px] rounded-3xl border border-divider bg-accent p-3 md:min-h-[690px] md:grid-cols-2">
        <div className="grid min-h-[480px] place-items-center px-5 py-10 sm:px-12">
          <Outlet />
        </div>
        <aside className="relative isolate hidden overflow-hidden rounded-2xl bg-[#8a8a8a] md:block">
          <div className="absolute inset-0 -z-20 bg-linear-to-b from-brand/30 via-transparent to-transparent" />
          <img src={woman} alt="" className="pointer-events-none absolute right-0 bottom-0 -z-10 h-3/4 w-full object-contain object-right-bottom" />
          <div className="px-9 pt-16 text-accent lg:px-12 lg:pt-20">
            <p className="max-w-[16rem] text-h1 leading-tight font-semibold">Very good works are waiting for you</p>
            <Link to={pathname === '/signup' ? '/signin' : '/signup'} className="mt-1 inline-block text-h2 font-semibold hover:underline">
              {pathname === '/signup' ? 'Sign in' : 'Sign up now'}
            </Link>
          </div>
        </aside>
      </div>
    </main>
  )
}
