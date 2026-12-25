import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChefHat,
  Clock,
  Info,
  PackageCheck,
  Receipt,
  RefreshCw,
  ShoppingBag,
  UtensilsCrossed,
  XCircle,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getOrderById, listMyOrders, listOrders, updateOrderStatus } from '../../api/orders'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { useAuth } from '../../lib/auth'
import { formatCurrency, formatRelativeTime } from '../../lib/format'
import type { Order, OrderStatus } from '../../types/api'

const sampleOrders: Order[] = [
  {
    id: 1042,
    tableId: 4,
    tableNumber: 4,
    customerId: null,
    orderType: 'DINE_IN',
    status: 'PREPARING',
    paymentStatus: 'UNPAID',
    discountAmount: 0,
    totalAmount: 29.5,
    notes: 'Extra lime on the side',
    createdAt: new Date(Date.now() - 8 * 60_000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 60_000).toISOString(),
    items: [
      { menuItemId: 1, name: 'Grilled Lemongrass Chicken', quantity: 2, unitPrice: 11.5 },
      { menuItemId: 2, name: 'Iced Jasmine Tea', quantity: 2, unitPrice: 3.25 },
    ],
  },
  {
    id: 1041,
    tableId: null,
    tableNumber: null,
    customerId: null,
    orderType: 'TAKEAWAY',
    status: 'READY',
    paymentStatus: 'PAID',
    discountAmount: 0,
    totalAmount: 18.0,
    notes: null,
    createdAt: new Date(Date.now() - 19 * 60_000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 60_000).toISOString(),
    items: [
      { menuItemId: 3, name: 'Crispy Beef Lok Lak', quantity: 1, unitPrice: 13.5 },
      { menuItemId: 4, name: 'Fresh Spring Rolls', quantity: 1, unitPrice: 4.5 },
    ],
  },
  {
    id: 1038,
    tableId: 2,
    tableNumber: 2,
    customerId: null,
    orderType: 'DINE_IN',
    status: 'SERVED',
    paymentStatus: 'PAID',
    discountAmount: 2,
    totalAmount: 34.0,
    notes: 'No peanuts',
    createdAt: new Date(Date.now() - 52 * 60_000).toISOString(),
    updatedAt: new Date(Date.now() - 25 * 60_000).toISOString(),
    items: [
      { menuItemId: 5, name: 'Amok Fish Curry', quantity: 2, unitPrice: 14.0 },
      { menuItemId: 6, name: 'Steamed Jasmine Rice', quantity: 2, unitPrice: 2.0 },
      { menuItemId: 7, name: 'Mango Sticky Rice', quantity: 1, unitPrice: 4.0 },
    ],
  },
]

const steps: { status: OrderStatus; label: string; icon: typeof Clock }[] = [
  { status: 'PENDING', label: 'Received', icon: Clock },
  { status: 'PREPARING', label: 'Preparing', icon: ChefHat },
  { status: 'READY', label: 'Ready', icon: PackageCheck },
  { status: 'SERVED', label: 'Served', icon: CheckCircle2 },
]

export function OrdersPage() {
  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'SERVED' | 'CANCELLED'>('ALL')
  const { user, isAuthenticated } = useAuth()
  const isStaff =
    user?.role === 'ADMIN' || user?.role === 'MANAGER' || user?.role === 'WAITER' || user?.role === 'KITCHEN'

  const query = useQuery({
    queryKey: ['orders', user?.role],
    queryFn: () =>
      isStaff
        ? listOrders(['PENDING', 'PREPARING', 'READY', 'SERVED', 'CANCELLED'])
        : listMyOrders(),
    enabled: isAuthenticated,
  })

  const usingPreview = !isAuthenticated || query.isError
  const orders = usingPreview ? sampleOrders : (query.data ?? [])

  const filtered = useMemo(
    () =>
      orders.filter((order) => {
        if (filter === 'ALL') return true
        if (filter === 'ACTIVE')
          return order.status === 'PENDING' || order.status === 'PREPARING' || order.status === 'READY'
        return order.status === filter
      }),
    [orders, filter],
  )

  return (
    <div className="page-shell py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
            <Receipt size={13} />
            Order History
          </span>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight">
            {isStaff ? 'All Orders' : 'My Orders'}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--color-muted)]">
            Track active tickets in real time and review completed orders.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isAuthenticated && (
            <Button variant="secondary" size="sm" onClick={() => void query.refetch()}>
              <RefreshCw size={15} />
              Refresh
            </Button>
          )}
          <Link to="/menu">
            <Button size="sm">
              <ShoppingBag size={15} />
              New order
            </Button>
          </Link>
        </div>
      </div>

      {usingPreview && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <div className="flex items-center gap-2.5">
            <Info size={17} className="shrink-0" />
            <span>
              {isAuthenticated
                ? 'Could not load live orders right now. Showing sample preview data.'
                : 'Showing sample order preview. Sign in to view your live orders.'}
            </span>
          </div>
          {!isAuthenticated && (
            <Link to="/login" className="font-bold text-brand hover:underline">
              Sign in &rarr;
            </Link>
          )}
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {(['ALL', 'ACTIVE', 'SERVED', 'CANCELLED'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              filter === tab
                ? 'bg-brand text-white shadow-sm'
                : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            {tab === 'ALL' ? 'All orders' : tab.charAt(0) + tab.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="mt-8 py-14 text-center">
          <Receipt className="mx-auto text-[var(--color-muted)]" size={32} />
          <h2 className="mt-3 text-lg font-bold">No orders in this view</h2>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Try switching filters or place a fresh order from the menu.
          </p>
        </Card>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((order) => (
            <Link to={`/orders/${order.id}`} key={order.id} className="group block">
              <Card className="flex h-full flex-col transition-all hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-lift dark:hover:border-orange-500/40">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-extrabold">Order #{order.id}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--color-muted)]">
                      <UtensilsCrossed size={12} />
                      {order.orderType === 'DINE_IN'
                        ? `Table ${order.tableNumber ?? order.tableId ?? '—'}`
                        : 'Takeaway'}
                      <span>&middot;</span>
                      {formatRelativeTime(order.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>

                <ul className="mt-4 flex-1 space-y-1.5 border-t border-[var(--color-border)] pt-3 text-sm">
                  {order.items.slice(0, 3).map((item, idx) => (
                    <li key={`${item.menuItemId}-${idx}`} className="flex justify-between gap-2">
                      <span className="truncate text-[var(--color-ink)]">
                        <span className="font-bold text-brand">{item.quantity}&times;</span>{' '}
                        {item.name}
                      </span>
                      <span className="shrink-0 text-[var(--color-muted)]">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                  {order.items.length > 3 && (
                    <li className="text-xs font-medium text-[var(--color-muted)]">
                      +{order.items.length - 3} more items
                    </li>
                  )}
                </ul>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border)] pt-3">
                  <div>
                    <p className="text-xs text-[var(--color-muted)]">
                      {order.paymentStatus === 'PAID' ? 'Paid' : 'Unpaid'}
                    </p>
                    <p className="text-base font-extrabold">{formatCurrency(order.totalAmount)}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-brand group-hover:gap-2 transition-all">
                    Track
                    <ArrowRight size={15} />
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export function OrderTrackingPage() {
  const { id } = useParams()
  const { isAuthenticated } = useAuth()
  const [localStatus, setLocalStatus] = useState<OrderStatus | null>(null)
  const [cancelling, setCancelling] = useState(false)

  const query = useQuery({
    queryKey: ['order', id],
    queryFn: () => getOrderById(id!),
    enabled: Boolean(id && isAuthenticated),
  })

  const fallback = sampleOrders.find((o) => String(o.id) === id) ?? sampleOrders[0]
  const order = query.data ?? fallback
  const activeStatus = localStatus ?? order.status
  const activeIndex = steps.findIndex((s) => s.status === activeStatus)

  const handleCancel = async () => {
    setCancelling(true)
    try {
      if (isAuthenticated && query.data) {
        await updateOrderStatus(order.id, 'CANCELLED')
        await query.refetch()
      }
      setLocalStatus('CANCELLED')
    } finally {
      setCancelling(false)
    }
  }

  return (
    <div className="page-shell py-8 sm:py-12">
      <Link
        to="/orders/mine"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
      >
        <ArrowLeft size={16} />
        Back to orders
      </Link>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--color-muted)]">
                Live order tracking
              </p>
              <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Order #{order.id}</h1>
              <p className="mt-1 text-sm text-[var(--color-muted)]">
                Placed {formatRelativeTime(order.createdAt)} &middot;{' '}
                {order.orderType === 'DINE_IN'
                  ? `Dine-in (Table ${order.tableNumber ?? order.tableId ?? '—'})`
                  : 'Takeaway'}
              </p>
            </div>
            <StatusBadge status={activeStatus} />
          </div>

          {activeStatus === 'CANCELLED' ? (
            <div className="mt-8 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              <XCircle size={26} className="shrink-0" />
              <div>
                <p className="font-bold">This order was cancelled</p>
                <p className="text-sm opacity-90">
                  Contact staff if you need help placing a replacement order.
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-8 grid gap-4 sm:grid-cols-4">
              {steps.map(({ status, label, icon: Icon }, idx) => {
                const done = idx <= activeIndex
                const current = idx === activeIndex
                return (
                  <div
                    key={status}
                    className={`rounded-2xl border p-4 transition-all ${
                      current
                        ? 'border-brand bg-[var(--color-brand-soft)] shadow-sm'
                        : done
                          ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-800/50 dark:bg-emerald-950/30'
                          : 'border-[var(--color-border)] bg-[var(--color-surface-muted)]/60 opacity-70'
                    }`}
                  >
                    <span
                      className={`grid size-10 place-items-center rounded-xl ${
                        current
                          ? 'bg-brand text-white'
                          : done
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[var(--color-surface)] text-[var(--color-muted)]'
                      }`}
                    >
                      <Icon size={19} />
                    </span>
                    <p className="mt-3 text-sm font-bold">{label}</p>
                    <p className="text-xs text-[var(--color-muted)]">
                      {current ? 'In progress' : done ? 'Completed' : 'Upcoming'}
                    </p>
                  </div>
                )
              })}
            </div>
          )}

          {order.notes && (
            <div className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4 text-sm">
              <span className="font-bold">Order notes: </span>
              <span className="text-[var(--color-muted)]">{order.notes}</span>
            </div>
          )}
        </Card>

        <Card className="flex flex-col">
          <h2 className="text-lg font-extrabold">Order summary</h2>
          <ul className="mt-4 flex-1 space-y-3 divide-y divide-[var(--color-border)]">
            {order.items.map((item, idx) => (
              <li key={`${item.menuItemId}-${idx}`} className="flex justify-between gap-3 pt-3 first:pt-0">
                <div>
                  <p className="text-sm font-semibold">
                    <span className="font-bold text-brand">{item.quantity}&times;</span> {item.name}
                  </p>
                  {item.specialInstructions && (
                    <p className="text-xs text-[var(--color-muted)]">{item.specialInstructions}</p>
                  )}
                </div>
                <span className="shrink-0 text-sm font-bold">
                  {formatCurrency(item.unitPrice * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-6 space-y-2 border-t border-[var(--color-border)] pt-4 text-sm">
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>Discount</span>
                <span>&minus;{formatCurrency(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[var(--color-muted)]">Total</span>
              <span className="text-xl font-extrabold">{formatCurrency(order.totalAmount)}</span>
            </div>
            <div className="flex justify-between text-xs text-[var(--color-muted)]">
              <span>Payment status</span>
              <span className="font-bold uppercase">{order.paymentStatus}</span>
            </div>
          </div>

          {activeStatus === 'PENDING' && (
            <Button
              variant="danger"
              className="mt-5 w-full"
              disabled={cancelling}
              onClick={() => void handleCancel()}
            >
              Cancel pending order
            </Button>
          )}
        </Card>
      </div>
    </div>
  )
}
