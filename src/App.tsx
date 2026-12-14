import { Suspense, useEffect } from 'react'
import { RouterProvider } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { checkSession } from '@/store/store'
import { logout, selectAuthStatus } from '@/store/slices/authSlice'
import { tokenExpiry } from '@/type/auth'
import router from '@/router/router'
import LocaleSync from '@/i18n/LocaleSync'

function Loading() {
  const { t } = useTranslation('common', { useSuspense: false })
  return <div role="status" aria-label={t('app.loading', { defaultValue: 'Loading…' })} className="border border-5 border-brand border-b-transparent rounded-full w-10 h-10 animate-spin mx-auto my-10" />
}

function SessionRouter() {
  const { t } = useTranslation('common')
  const dispatch = useAppDispatch()
  const status = useAppSelector(selectAuthStatus)
  const token = useAppSelector(state => state.auth.tokens?.accessToken)
  const checking = useAppSelector(state => state.auth.checkId !== null)

  useEffect(() => {
    if (status !== 'authenticated' || checking || !token) return
    const expiresAt = tokenExpiry(token)
    if (!expiresAt) return
    // Allow for clock skew if the server still accepts a locally expired token.
    const remaining = expiresAt - Date.now()
    const delay = remaining > 0 ? Math.min(remaining + 1000, 2_147_483_647) : 30_000
    const timer = window.setTimeout(() => dispatch(checkSession()), delay)
    return () => window.clearTimeout(timer)
  }, [checking, dispatch, status, token])

  if (status === 'checking') return <Loading />
  if (status === 'error') {
    return (
      <main className="mx-auto my-12 max-w-md space-y-4 px-4 text-center">
        <p role="alert">{t('errors.session')}</p>
        <div className="flex justify-center gap-2">
          <button className="button button-primary" onClick={() => dispatch(checkSession())}>{t('actions.retry')}</button>
          <button className="button button-outline" onClick={() => dispatch(logout())}>{t('navigation.signOut')}</button>
        </div>
      </main>
    )
  }
  return <RouterProvider router={router} />
}

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <LocaleSync />
      <SessionRouter />
    </Suspense>
  )
}
