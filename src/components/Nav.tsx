import { NavLink } from 'react-router'

const links = [
  { to: '/search', label: 'Search' },
  { to: '/collection', label: 'Collection' },
  { to: '/wishlist', label: 'Wishlist' },
  { to: '/recommendations', label: 'For You' },
  { to: '/insights', label: 'Insights' },
]

export default function Nav() {
  return (
    <header className="flex items-center justify-between px-6 py-3 border-b border-wax-border bg-wax-bg/80 backdrop-blur sticky top-0 z-30">
      <NavLink to="/" className="flex items-center gap-2 font-bold text-lg tracking-tight text-wax-accent">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="3" fill="#0f0f0f" />
          <circle cx="12" cy="12" r="1" />
        </svg>
        Wax
      </NavLink>

      <nav className="flex gap-1">
        {links.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              [
                'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-wax-surface text-white'
                  : 'text-wax-muted hover:text-white',
              ].join(' ')
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}
