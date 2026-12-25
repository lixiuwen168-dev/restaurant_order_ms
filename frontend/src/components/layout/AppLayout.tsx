import {
  ChefHat,
  ClipboardList,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu as MenuIcon,
  Moon,
  ShoppingBag,
  Sun,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/auth'
import { useTheme } from '../../lib/theme'

const navItems = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/menu', label: 'Menu', icon: ShoppingBag },
  { to: '/orders/mine', label: 'Orders', icon: ClipboardList },
  { to: '/pos', label: 'POS', icon: UtensilsCrossed },
  { to: '/kitchen', label: 'Kitchen', icon: ChefHat },
  { to: '/admin', label: 'Admin', icon: LayoutDashboard },
]

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { theme, toggleTheme } = useTheme()
  const { user, isAuthenticated, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const isKitchen = location.pathname.startsWith('/kitchen')

  const handleLogout = () => {
    logout()
    setMobileOpen(false)
    navigate('/')
  }

  return (
    <div className={`flex min-h-screen flex-col ${isKitchen ? 'bg-slate-950 text-slate-100' : ''}`}>
      <header
        className={`sticky top-0 z-40 border-b ${
          isKitchen
            ? 'border-slate-800 bg-slate-950/90 backdrop-blur-md'
            : 'glass-header border-[var(--color-border)]'
        }`}
      >
        <div className="page-shell flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex shrink-0 items-center gap-2.5 font-extrabold tracking-tight">
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-sm">
              <UtensilsCrossed size={18} />
            </span>
            <span className={isKitchen ? 'text-white' : 'text-[var(--color-ink)]'}>
              Table <span className="text-brand">&amp;</span> Thyme
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {navItems.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2 text-sm font-semibold transition-all ${
                    isActive
                      ? isKitchen
                        ? 'bg-orange-500/20 text-orange-300'
                        : 'bg-[var(--color-brand-soft)] text-brand'
                      : isKitchen
                        ? 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        : 'text-[var(--color-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-ink)]'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {!isKitchen && (
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="grid size-10 place-items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] transition hover:text-[var(--color-ink)]"
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            )}

            {isAuthenticated && user ? (
              <div className="hidden items-center gap-2 sm:flex">
                <span
                  className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                    isKitchen
                      ? 'border-slate-700 bg-slate-900 text-slate-200'
                      : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)]'
                  }`}
                >
                  <span className="grid size-5 place-items-center rounded-full bg-brand text-[10px] font-bold text-white">
                    {user.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="max-w-[110px] truncate">{user.name}</span>
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  className={`grid size-10 place-items-center rounded-xl border transition ${
                    isKitchen
                      ? 'border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white'
                      : 'border-[var(--color-border)] text-[var(--color-muted)] hover:bg-[var(--color-surface-muted)] hover:text-red-600'
                  }`}
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className={`hidden items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition sm:inline-flex ${
                  isKitchen
                    ? 'bg-orange-500 text-white hover:bg-orange-600'
                    : 'bg-brand text-white shadow-sm hover:bg-brand-hover'
                }`}
              >
                <LogIn size={16} />
                Sign in
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className={`grid size-10 place-items-center rounded-xl border md:hidden ${
                isKitchen
                  ? 'border-slate-700 bg-slate-900 text-slate-200'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)]'
              }`}
            >
              {mobileOpen ? <X size={19} /> : <MenuIcon size={19} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div
            className={`border-t px-4 py-3 md:hidden ${
              isKitchen
                ? 'border-slate-800 bg-slate-950'
                : 'border-[var(--color-border)] bg-[var(--color-surface)]'
            }`}
          >
            <nav className="grid gap-1" aria-label="Mobile navigation">
              {navItems.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                      isActive
                        ? isKitchen
                          ? 'bg-orange-500/20 text-orange-300'
                          : 'bg-[var(--color-brand-soft)] text-brand'
                        : isKitchen
                          ? 'text-slate-300 hover:bg-slate-900'
                          : 'text-[var(--color-muted)] hover:bg-[var(--color-surface-muted)]'
                    }`
                  }
                >
                  <Icon size={18} />
                  {label}
                </NavLink>
              ))}
              <div className="mt-2 border-t border-[var(--color-border)] pt-2">
                {isAuthenticated && user ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <LogOut size={18} />
                    Sign out ({user.name})
                  </button>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-xl bg-brand px-3 py-2.5 text-sm font-semibold text-white"
                  >
                    <LogIn size={18} />
                    Sign in
                  </Link>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {!isKitchen && (
        <footer className="mt-auto border-t border-[var(--color-border)] bg-[var(--color-surface)]/70">
          <div className="page-shell flex flex-wrap items-center justify-between gap-3 py-6 text-xs text-[var(--color-muted)]">
            <p className="font-medium">
              Table &amp; Thyme &middot; Restaurant Order Management System
            </p>
            <div className="flex items-center gap-4">
              <Link to="/menu" className="hover:text-brand">Menu</Link>
              <Link to="/orders/mine" className="hover:text-brand">Orders</Link>
              <Link to="/pos" className="hover:text-brand">POS</Link>
              <Link to="/kitchen" className="hover:text-brand">Kitchen</Link>
            </div>
          </div>
        </footer>
      )}
    </div>
  )
}
