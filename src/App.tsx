import { Suspense } from 'react'
import { RouterProvider } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import router from '@/router/router'
import LocaleSync from '@/i18n/LocaleSync'

function Loading() {
  const { t } = useTranslation('common', { useSuspense: false })
  return <div role="status" aria-label={t('app.loading', { defaultValue: 'Loading…' })} className="border border-5 border-brand border-b-transparent rounded-full w-10 h-10 animate-spin mx-auto my-10" />
}

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <LocaleSync />
      <RouterProvider router={router} />
    </Suspense>
  )
}
