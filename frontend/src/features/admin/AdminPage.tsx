import { useQuery } from '@tanstack/react-query'
import {
  BarChart3,
  Clock,
  DollarSign,
  LayoutGrid,
  Plus,
  ShoppingBag,
  TrendingUp,
  Users,
  UtensilsCrossed,
} from 'lucide-react'
import { useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { getMenu } from '../../api/menu'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { formatCurrency } from '../../lib/format'
import type { OrderStatus, TableStatus } from '../../types/api'

type AdminTab = 'overview' | 'orders' | 'menu' | 'tables' | 'staff'

const revenueData = [
  { day: 'Mon', revenue: 1240 },
  { day: 'Tue', revenue: 1580 },
  { day: 'Wed', revenue: 1420 },
  { day: 'Thu', revenue: 1890 },
  { day: 'Fri', revenue: 2640 },
  { day: 'Sat', revenue: 3120 },
  { day: 'Sun', revenue: 2490 },
]

const recentOrders: {
  id: number
  source: string
  items: number
  total: number
  status: OrderStatus
  time: string
}[] = [
  { id: 2048, source: 'Table 4', items: 3, total: 36.5, status: 'PENDING', time: '3m ago' },
  { id: 2047, source: 'Takeaway', items: 3, total: 18.0, status: 'PENDING', time: '12m ago' },
  { id: 2045, source: 'Table 2', items: 6, total: 24.5, status: 'PREPARING', time: '7m ago' },
  { id: 2043, source: 'Table 7', items: 2, total: 27.0, status: 'READY', time: '16m ago' },
  { id: 2041, source: 'Table 1', items: 4, total: 42.0, status: 'SERVED', time: '32m ago' },
]

const tables: { id: number; seats: number; status: TableStatus; server: string }[] = [
  { id: 1, seats: 2, status: 'AVAILABLE', server: 'Unassigned' },
  { id: 2, seats: 4, status: 'OCCUPIED', server: 'Sophea' },
  { id: 3, seats: 4, status: 'AVAILABLE', server: 'Unassigned' },
  { id: 4, seats: 6, status: 'OCCUPIED', server: 'Dara' },
  { id: 5, seats: 2, status: 'RESERVED', server: 'Sophea' },
  { id: 6, seats: 8, status: 'AVAILABLE', server: 'Unassigned' },
]

const staff = [
  { name: 'Admin Owner', role: 'ADMIN', email: 'admin@restaurant.local', status: 'Active' },
  { name: 'Manager Lin', role: 'MANAGER', email: 'manager@restaurant.local', status: 'On shift' },
  { name: 'Sophea Chan', role: 'WAITER', email: 'waiter@restaurant.local', status: 'On shift' },
  { name: 'Chef Vannak', role: 'KITCHEN', email: 'kitchen@restaurant.local', status: 'On shift' },
]

const tabs: { key: AdminTab; label: string; icon: typeof BarChart3 }[] = [
  { key: 'overview', label: 'Overview', icon: BarChart3 },
  { key: 'orders', label: 'Orders', icon: ShoppingBag },
  { key: 'menu', label: 'Menu', icon: UtensilsCrossed },
  { key: 'tables', label: 'Tables', icon: LayoutGrid },
  { key: 'staff', label: 'Staff', icon: Users },
]

const kpis = [
  {
    label: "Today's Revenue",
    value: '$2,640',
    trend: '+14.2%',
    icon: DollarSign,
    tone: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
  {
    label: 'Active Orders',
    value: '18',
    trend: '4 pending',
    icon: ShoppingBag,
    tone: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300',
  },
  {
    label: 'Avg Prep Time',
    value: '11.4m',
    trend: '-1.8m',
    icon: Clock,
    tone: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  },
  {
    label: 'Table Occupancy',
    value: '72%',
    trend: '6 / 8 active',
    icon: Users,
    tone: 'bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300',
  },
]

const tableBadge: Record<TableStatus, string> = {
  AVAILABLE: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
  OCCUPIED: 'bg-orange-100 text-orange-800 dark:bg-orange-500/15 dark:text-orange-300',
  RESERVED: 'bg-purple-100 text-purple-800 dark:bg-purple-500/15 dark:text-purple-300',
}

export function AdminPage() {
  const [tab, setTab] = useState<AdminTab>('overview')
  const menuQuery = useQuery({ queryKey: ['menu'], queryFn: getMenu })
  const menuItems = (menuQuery.data ?? []).flatMap((c) =>
    c.items.map((item) => ({ ...item, category: c.name })),
  )

  return (
    <div className="page-shell py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-purple-700 dark:bg-purple-500/15 dark:text-purple-300">
            <BarChart3 size={13} />
            Management Console
          </span>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight">Admin Dashboard</h1>
          <p className="mt-1.5 text-sm text-[var(--color-muted)]">
            Monitor revenue, live orders, menu catalog, floor tables, and team accounts.
          </p>
        </div>

        <Button size="sm" onClick={() => setTab('menu')}>
          <Plus size={16} />
          Manage menu
        </Button>
      </div>

      <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto border-b border-[var(--color-border)] pb-3">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === key
                ? 'bg-brand text-white shadow-sm'
                : 'text-[var(--color-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpis.map(({ label, value, trend, icon: Icon, tone }) => (
              <Card key={label} className="flex flex-col justify-between">
                <div className="flex items-start justify-between">
                  <span className={`grid size-10 place-items-center rounded-xl ${tone}`}>
                    <Icon size={19} />
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-surface-muted)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-muted)]">
                    <TrendingUp size={11} />
                    {trend}
                  </span>
                </div>
                <div className="mt-4">
                  <p className="text-xs font-semibold text-[var(--color-muted)]">{label}</p>
                  <p className="mt-0.5 text-3xl font-extrabold tracking-tight">{value}</p>
                </div>
              </Card>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold">Weekly Revenue</h2>
                  <p className="text-xs text-[var(--color-muted)]">Sample daily sales performance</p>
                </div>
                <span className="text-sm font-extrabold text-brand">$14,380</span>
              </div>
              <div className="mt-5 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                    <XAxis dataKey="day" stroke="var(--color-muted)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis
                      stroke="var(--color-muted)"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `$${v}`}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgb(234 88 12 / 8%)' }}
                      contentStyle={{
                        backgroundColor: 'var(--color-surface)',
                        borderColor: 'var(--color-border)',
                        borderRadius: '12px',
                        color: 'var(--color-ink)',
                      }}
                      formatter={(value: number) => [formatCurrency(value), 'Revenue']}
                    />
                    <Bar dataKey="revenue" fill="#ea580c" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <h2 className="text-lg font-extrabold">Recent Orders</h2>
              <ul className="mt-4 divide-y divide-[var(--color-border)]">
                {recentOrders.map((o) => (
                  <li key={o.id} className="flex items-center justify-between gap-3 py-3 first:pt-0">
                    <div>
                      <p className="text-sm font-bold">
                        #{o.id}{' '}
                        <span className="font-normal text-[var(--color-muted)]">&middot; {o.source}</span>
                      </p>
                      <p className="text-xs text-[var(--color-muted)]">
                        {o.items} items &middot; {o.time}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-extrabold">{formatCurrency(o.total)}</p>
                      <StatusBadge status={o.status} />
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <Card className="mt-6 overflow-x-auto p-0">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
              <tr>
                <th className="px-5 py-3.5">Order</th>
                <th className="px-5 py-3.5">Source</th>
                <th className="px-5 py-3.5">Items</th>
                <th className="px-5 py-3.5">Total</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {recentOrders.map((o) => (
                <tr key={o.id} className="hover:bg-[var(--color-surface-muted)]/60">
                  <td className="px-5 py-4 font-bold">#{o.id}</td>
                  <td className="px-5 py-4">{o.source}</td>
                  <td className="px-5 py-4">{o.items}</td>
                  <td className="px-5 py-4 font-bold">{formatCurrency(o.total)}</td>
                  <td className="px-5 py-4">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-5 py-4 text-[var(--color-muted)]">{o.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === 'menu' && (
        <Card className="mt-6 overflow-x-auto p-0">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
            <h2 className="text-base font-extrabold">Menu Catalog</h2>
            <span className="text-xs font-semibold text-[var(--color-muted)]">
              {menuItems.length > 0 ? `${menuItems.length} live items` : 'Connect backend for live items'}
            </span>
          </div>
          {menuItems.length === 0 ? (
            <div className="p-10 text-center text-sm text-[var(--color-muted)]">
              No live menu items loaded yet. Start the backend API to manage categories and dishes.
            </div>
          ) : (
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
                <tr>
                  <th className="px-5 py-3.5">Dish</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Stock</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {menuItems.map((item) => (
                  <tr key={item.id} className="hover:bg-[var(--color-surface-muted)]/60">
                    <td className="px-5 py-4 font-bold">{item.name}</td>
                    <td className="px-5 py-4 text-[var(--color-muted)]">{item.category}</td>
                    <td className="px-5 py-4 font-bold text-brand">{formatCurrency(item.price)}</td>
                    <td className="px-5 py-4">{item.stockQuantity ?? 'Unlimited'}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          item.available
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300'
                        }`}
                      >
                        {item.available ? 'Available' : 'Hidden'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      )}

      {tab === 'tables' && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tables.map((t) => (
            <Card key={t.id} className="flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-extrabold">Table {t.id}</h3>
                  <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                    {t.seats} seats &middot; Server: {t.server}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${tableBadge[t.status]}`}>
                  {t.status}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'staff' && (
        <Card className="mt-6 overflow-x-auto p-0">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
              <tr>
                <th className="px-5 py-3.5">Name</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {staff.map((person) => (
                <tr key={person.email} className="hover:bg-[var(--color-surface-muted)]/60">
                  <td className="px-5 py-4 font-bold">{person.name}</td>
                  <td className="px-5 py-4">
                    <span className="rounded-full bg-[var(--color-surface-muted)] px-2.5 py-0.5 text-xs font-bold">
                      {person.role}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-[var(--color-muted)]">{person.email}</td>
                  <td className="px-5 py-4 font-semibold text-emerald-600 dark:text-emerald-400">
                    {person.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  )
}
