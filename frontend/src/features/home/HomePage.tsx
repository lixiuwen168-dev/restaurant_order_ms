import {
  ArrowRight,
  BarChart3,
  ChefHat,
  ClipboardList,
  Clock,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'

const areas = [
  {
    to: '/menu',
    title: 'Customer Menu',
    detail: 'QR-ready dish browsing, dietary filters, search, and slide-over cart checkout.',
    tag: 'Guests',
    icon: ShoppingBag,
    tone: 'bg-orange-100 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400',
  },
  {
    to: '/orders/mine',
    title: 'Order Tracking',
    detail: 'Follow every order from pending to served with live status steps and history.',
    tag: 'Live status',
    icon: ClipboardList,
    tone: 'bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
  },
  {
    to: '/pos',
    title: 'Waiter POS',
    detail: 'Interactive dining table grid, fast menu entry, notes, discounts, and ticket builder.',
    tag: 'Floor staff',
    icon: UtensilsCrossed,
    tone: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
  },
  {
    to: '/kitchen',
    title: 'Kitchen Display',
    detail: 'High-contrast dark kanban board with elapsed timers and one-tap ticket bumps.',
    tag: 'KDS Dark UI',
    icon: ChefHat,
    tone: 'bg-slate-900 text-orange-400 dark:bg-slate-800 dark:text-orange-300',
  },
  {
    to: '/admin',
    title: 'Admin Dashboard',
    detail: 'Sales analytics, order logs, menu items, table layout, and team management.',
    tag: 'Managers',
    icon: BarChart3,
    tone: 'bg-purple-100 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400',
  },
]

const highlights = [
  { label: 'Real-time sync', value: 'WebSocket ready', icon: Sparkles },
  { label: 'Role-based access', value: '5 staff & guest roles', icon: ShieldCheck },
  { label: 'Fast workflows', value: 'Touch-friendly targets', icon: Clock },
]

export function HomePage() {
  return (
    <div>
      <section className="hero-glow border-b border-[var(--color-border)]">
        <div className="page-shell py-14 sm:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.14em] text-brand dark:border-orange-500/30 dark:bg-orange-500/10">
              <Sparkles size={14} />
              Restaurant Operations Platform
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-[var(--color-ink)] sm:text-6xl sm:leading-[1.08]">
              A smoother service <span className="text-brand">starts here.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--color-muted)]">
              Run your dining room, kitchen, and QR menu from one clean workspace. Fast for waiters,
              readable on kitchen displays, and effortless for guests.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/menu"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-hover"
              >
                <ShoppingBag size={18} />
                Browse Customer Menu
              </Link>
              <Link
                to="/pos"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-6 text-sm font-semibold text-[var(--color-ink)] transition hover:bg-[var(--color-surface-muted)]"
              >
                Open Waiter POS
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/kitchen"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-slate-900 px-6 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700"
              >
                <ChefHat size={18} className="text-orange-400" />
                Kitchen Display
              </Link>
            </div>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {highlights.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="flex items-center gap-3.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/90 p-4 shadow-sm"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--color-brand-soft)] text-brand">
                  <Icon size={18} />
                </span>
                <div>
                  <p className="text-xs font-medium text-[var(--color-muted)]">{label}</p>
                  <p className="text-sm font-bold text-[var(--color-ink)]">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page-shell py-12 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Explore every screen
            </h2>
            <p className="mt-1.5 text-sm text-[var(--color-muted)]">
              Jump directly into any role workspace across Table &amp; Thyme.
            </p>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
          >
            Sign in to connect live data
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {areas.map(({ to, title, detail, tag, icon: Icon, tone }) => (
            <Link to={to} key={to} className="group block">
              <Card className="flex h-full flex-col transition-all duration-200 group-hover:-translate-y-1 group-hover:border-orange-300 group-hover:shadow-lift dark:group-hover:border-orange-500/40">
                <div className="flex items-start justify-between gap-3">
                  <span className={`grid size-12 place-items-center rounded-2xl ${tone}`}>
                    <Icon size={22} />
                  </span>
                  <span className="rounded-full bg-[var(--color-surface-muted)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-muted)]">
                    {tag}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-[var(--color-ink)]">{title}</h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[var(--color-muted)]">
                  {detail}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand transition-all group-hover:gap-2.5">
                  Open workspace
                  <ArrowRight size={16} />
                </span>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
