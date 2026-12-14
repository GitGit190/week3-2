import { useTranslation } from 'react-i18next'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import SettingsMenu from '@/components/SettingsMenu'
import woman from '@/assets/woman 1.png'
import { useAppSelector } from '@/store/hooks'
import { selectIsAuthenticated } from '@/store/slices/authSlice'

export default function AuthLayout() {
  const { t } = useTranslation('auth')
  const { pathname } = useLocation()
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  if (isAuthenticated) return <Navigate to="/products" replace />

  return (
    <main className="grid min-h-dvh place-items-center bg-surface-muted px-5 py-8 sm:px-10">
      <div className="grid w-full max-w-[1120px] rounded-3xl border border-divider bg-accent p-3 md:min-h-[690px] md:grid-cols-2">
        <div className="relative grid min-h-[480px] place-items-center px-5 pt-24 pb-10 sm:px-12">
          <div className="absolute inset-x-5 top-5 mx-auto max-w-xs sm:inset-x-12"><SettingsMenu /></div>
          <Outlet />
        </div>
        <aside className="relative isolate hidden overflow-hidden rounded-2xl bg-[#8a8a8a] md:block">
          <div className="absolute inset-0 -z-20 bg-linear-to-b from-brand/30 via-transparent to-transparent" />
          <img src={woman} alt="" className="pointer-events-none absolute inset-e-0 bottom-0 -z-10 h-3/4 w-full object-contain object-right-bottom rtl:object-left-bottom" />
          <div className="px-9 pt-16 text-accent lg:px-12 lg:pt-20">
            <p className="max-w-[16rem] text-h1 leading-tight font-semibold">{t('hero.heading')}</p>
            <Link to={pathname === '/signup' ? '/signin' : '/signup'} className="mt-1 inline-block text-h2 font-semibold hover:underline">
              {pathname === '/signup' ? t('signIn.submit') : t('hero.signUp')}
            </Link>
          </div>
        </aside>
      </div>
    </main>
  )
}
