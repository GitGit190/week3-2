import { Link, matchPath, useLocation } from 'react-router-dom'
import LogoIcon from '../assets/logo.svg?react'
import ProductIcon from '../assets/product.svg?react'
import UserIcon from '../assets/user.svg?react'
import WorldIcon from '../assets/world.svg?react'

const items = [
  { to: '/products', label: 'Products', icon: ProductIcon },
  { to: '/users', label: 'Users', icon: UserIcon },
  { to: '/posts', label: 'Posts', icon: WorldIcon },
]

interface SidebarProps {
  onSignOut: () => void
}

export default function Sidebar({ onSignOut }: SidebarProps) {
  const { pathname } = useLocation()
  const selected = items.find(({ to }) => matchPath({ path: to, end: false }, pathname))?.to

  return (
    <aside className="flex shrink-0 flex-wrap items-center justify-between gap-2 bg-accent max-md:px-1 py-4 md:fixed md:top-0 md:left-0 md:z-10 md:h-dvh md:w-44 md:flex-col md:flex-nowrap md:items-stretch md:justify-start md:gap-10 md:overflow-y-auto md:py-9">
      
      <Link to="/products" aria-label="Products home" className="self-center text-brand">
        <LogoIcon aria-hidden="true" focusable="false" className="size-10 shrink-0 md:size-12" />
      </Link>
      
      <nav aria-label="Main navigation" className="flex items-center gap-1 max-md:rounded-md max-md:overflow-hidden max-md:border max-md:border-brand-muted md:flex-col md:items-stretch md:gap-2 ml-4">
        {items.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            aria-current={selected === to ? 'page' : undefined}
            className={`flex items-center gap-2  md:rounded-tl-md md:rounded-bl-md p-1 md:px-3 md:py-2 text-body-sm font-medium ${selected === to ? 'bg-brand-muted text-accent' : 'hover:bg-accent-muted'}`}
          >
            <Icon aria-hidden="true" focusable="false" className="size-4 shrink-0 hidden md:block" />
            {label}
          </Link>
        ))}
      </nav>
      <button type="button" onClick={onSignOut} className="self-center rounded-md px-3 py-2 text-body-sm font-medium hover:bg-accent-muted md:mt-auto md:self-start">
        Sign out
      </button>
    </aside>
  )
}

