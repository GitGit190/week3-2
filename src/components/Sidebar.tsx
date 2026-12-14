import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, matchPath, useLocation } from 'react-router-dom'
import { useAppSelector } from '@/store/hooks'
import { selectCurrentUser } from '@/store/slices/authSlice'
import Modal from './Modal'
import SettingsMenu from './SettingsMenu'
import LogoIcon from '@/assets/logo.svg?react'
import ProductIcon from '@/assets/product.svg?react'
import UserIcon from '@/assets/user.svg?react'
import WorldIcon from '@/assets/world.svg?react'

const items = [
  { to: '/products', labelKey: 'navigation.products', icon: ProductIcon },
  { to: '/users', labelKey: 'navigation.users', icon: UserIcon },
  { to: '/posts', labelKey: 'navigation.posts', icon: WorldIcon },
]

interface SidebarProps {
  onSignOut: () => void
}

export default function Sidebar({ onSignOut }: SidebarProps) {
  const { t } = useTranslation('common')
  const user = useAppSelector(selectCurrentUser)
  const { pathname } = useLocation()
  const [showSignOut, setShowSignOut] = useState(false)
  const signOutLabel = t('navigation.signOut')
  const selected = items.find(({ to }) => matchPath({ path: to, end: false }, pathname))?.to

  return (
    <aside className="flex shrink-0 flex-wrap items-center justify-between gap-2 bg-accent max-md:px-1 py-4 md:fixed md:top-0 md:inset-s-0 md:z-10 md:h-dvh md:w-44 md:flex-col md:flex-nowrap md:items-stretch md:justify-start md:gap-10 md:overflow-y-auto md:py-9">

      <Link to="/products" aria-label={t('navigation.home')} className="self-center text-brand">
        <LogoIcon aria-hidden="true" focusable="false" className="size-10 shrink-0 md:size-12" />
      </Link>

      <nav aria-label={t('navigation.label')} className="flex items-center gap-1 max-md:rounded-md max-md:overflow-hidden md:flex-col md:items-stretch md:gap-2 ms-4">
        {items.map(({ to, labelKey, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            aria-current={selected === to ? 'page' : undefined}
            className={`flex items-center gap-2 md:rounded-ss-md md:rounded-es-md p-1 md:px-3 md:py-2 text-body-sm font-medium ${selected === to ? 'bg-brand-muted text-accent' : 'hover:bg-accent-muted'}`}
          >
            <Icon aria-hidden="true" focusable="false" className="size-4 shrink-0 hidden md:block" />
            {t(labelKey)}
          </Link>
        ))}
      </nav>
      <div className="flex w-full max-w-44 min-w-0 flex-col items-stretch gap-2 md:mt-auto md:px-3">
        {user && (
          <div className="flex min-w-0 items-center gap-2 px-2">
            <img src={user.image} alt="" className="size-8 shrink-0 rounded-full bg-surface-muted" />
            <div className="min-w-0">
              <p className="truncate text-body-sm font-medium">{user.firstName} {user.lastName}</p>
              <p className="truncate text-caption">@{user.username}</p>
            </div>
          </div>
        )}
        <SettingsMenu />
        <button type="button" onClick={() => setShowSignOut(true)} className="w-full rounded-md px-3 py-2 text-body-sm font-medium hover:bg-accent-muted">
          {signOutLabel}
        </button>
      </div>
      {showSignOut && (
        <Modal title={signOutLabel} onClose={() => setShowSignOut(false)}>
          <p className="text-body-sm">{t('actions.confirmSignOut', { defaultValue: signOutLabel + '?' })}</p>
          <div className="mt-6 form-actions">
            <button type="button" className="button button-outline" onClick={() => setShowSignOut(false)}>{t('actions.cancel')}</button>
            <button type="button" className="button button-primary" onClick={onSignOut}>{signOutLabel}</button>
          </div>
        </Modal>
      )}
    </aside>
  )
}
