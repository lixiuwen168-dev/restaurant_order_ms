import { useQuery } from '@tanstack/react-query'
import {
  Bell,
  BellOff,
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  RefreshCw,
  UtensilsCrossed,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { listOrders, updateOrderStatus } from '../../api/orders'
import { useAuth } from '../../lib/auth'
import type { Order, OrderStatus } from '../../types/api'

const initialKitchenTickets: Order[] = [
  {
    id: 2048,
    tableId: 4,
    tableNumber: 4,
    customerId: null,
    orderType: 'DINE_IN',
    status: 'PENDING',
    paymentStatus: 'UNPAID',
    discountAmount: 0,
    totalAmount: 36.5,
    notes: 'Allergy: no peanuts',
    createdAt: new Date(Date.now() - 3 * 60_000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 60_000).toISOString(),
    items: [
      { menuItemId: 1, name: 'Grilled Lemongrass Chicken', quantity: 2, unitPrice: 11.5, specialInstructions: 'Extra spicy' },
      { menuItemId: 2, name: 'Crispy Beef Lok Lak', quantity: 1, unitPrice: 13.5 },
    ],
  },
  {
    id: 2047,
    tableId: null,
    tableNumber: null,
    customerId: null,
    orderType: 'TAKEAWAY',
    status: 'PENDING',
    paymentStatus: 'PAID',
    discountAmount: 0,
    totalAmount: 18.0,
    notes: 'Pack cutlery',
    createdAt: new Date(Date.now() - 12 * 60_000).toISOString(),
    updatedAt: new Date(Date.now() - 12 * 60_000).toISOString(),
    items: [
      { menuItemId: 3, name: 'Amok Fish Curry', quantity: 1, unitPrice: 14.0 },
      { menuItemId: 4, name: 'Steamed Jasmine Rice', quantity: 2, unitPrice: 2.0 },
    ],
  },
  {
    id: 2045,
    tableId: 2,
    tableNumber: 2,
    customerId: null,
    orderType: 'DINE_IN',
    status: 'PREPARING',
    paymentStatus: 'UNPAID',
    discountAmount: 0,
    totalAmount: 24.5,
    notes: null,
    createdAt: new Date(Date.now() - 7 * 60_000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 60_000).toISOString(),
    items: [
      { menuItemId: 5, name: 'Green Mango Salad', quantity: 1, unitPrice: 6.0 },
      { menuItemId: 6, name: 'Fresh Spring Rolls', quantity: 2, unitPrice: 4.5 },
      { menuItemId: 7, name: 'Iced Jasmine Tea', quantity: 3, unitPrice: 3.16 },
    ],
  },
  {
    id: 2043,
    tableId: 7,
    tableNumber: 7,
    customerId: null,
    orderType: 'DINE_IN',
    status: 'READY',
    paymentStatus: 'UNPAID',
    discountAmount: 0,
    totalAmount: 27.0,
    notes: 'Serve together',
    createdAt: new Date(Date.now() - 16 * 60_000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 60_000).toISOString(),
    items: [
      { menuItemId: 8, name: 'Crispy Beef Lok Lak', quantity: 2, unitPrice: 13.5 },
    ],
  },
]

const columns: {
  status: 'PENDING' | 'PREPARING' | 'READY'
  title: string
  accent: string
  badge: string
  actionLabel: string
  nextStatus: OrderStatus
  buttonClass: string
  icon: typeof Clock
}[] = [
  {
    status: 'PENDING',
    title: 'Pending',
    accent: 'border-amber-500/40',
    badge: 'bg-amber-500/20 text-amber-300',
    actionLabel: 'Start preparing',
    nextStatus: 'PREPARING',
    buttonClass: 'bg-amber-500 text-slate-950 hover:bg-amber-400',
    icon: Clock,
  },
  {
    status: 'PREPARING',
    title: 'Preparing',
    accent: 'border-blue-500/40',
    badge: 'bg-blue-500/20 text-blue-300',
    actionLabel: 'Mark ready',
    nextStatus: 'READY',
    buttonClass: 'bg-blue-500 text-white hover:bg-blue-400',
    icon: Flame,
  },
  {
    status: 'READY',
    title: 'Ready to serve',
    accent: 'border-emerald-500/40',
    badge: 'bg-emerald-500/20 text-emerald-300',
    actionLabel: 'Bump / Served',
    nextStatus: 'SERVED',
    buttonClass: 'bg-emerald-500 text-slate-950 hover:bg-emerald-400',
    icon: CheckCircle2,
  },
]

function minutesAgo(iso: string, now: number) {
  return Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60_000))
}

export function KitchenPage() {
  const { user, isAuthenticated } = useAuth()
  const canReadStaffOrders =
    isAuthenticated &&
    (user?.role === 'KITCHEN' ||
      user?.role === 'WAITER' ||
      user?.role === 'MANAGER' ||
      user?.role === 'ADMIN')

  const [now, setNow] = useState(Date.now())
  const [soundOn, setSoundOn] = useState(true)
  const [tickets, setTickets] = useState<Order[]>(initialKitchenTickets)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15_000)
    return () => window.clearInterval(timer)
  }, [])

  const query = useQuery({
    queryKey: ['kitchen-orders'],
    queryFn: () => listOrders(['PENDING', 'PREPARING', 'READY']),
    enabled: canReadStaffOrders,
    refetchInterval: 10_000,
  })

  const liveMode = canReadStaffOrders && query.isSuccess
  const sourceTickets = liveMode ? query.data ?? [] : tickets

  const moveTicket = async (order: Order, nextStatus: OrderStatus) => {
    if (liveMode) {
      await updateOrderStatus(order.id, nextStatus)
      await query.refetch()
      return
    }
    setTickets((prev) =>
      nextStatus === 'SERVED'
        ? prev.filter((t) => t.id !== order.id)
        : prev.map((t) =>
            t.id === order.id ? { ...t, status: nextStatus, updatedAt: new Date().toISOString() } : t,
          ),
    )
  }

  return (
    <div className="mx-auto min-h-[calc(100vh-4rem)] max-w-[1600px] px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3.5">
          <span className="grid size-11 place-items-center rounded-2xl bg-orange-500/20 text-orange-400">
            <ChefHat size={24} />
          </span>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-extrabold tracking-tight text-white">
                Kitchen Display
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  liveMode
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                <span
                  className={`size-1.5 rounded-full ${
                    liveMode ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                  }`}
                />
                {liveMode ? 'Live API' : 'Interactive Preview'}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {sourceTickets.length} active tickets &middot;{' '}
              {new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
          >
            {soundOn ? <Bell size={15} className="text-orange-400" /> : <BellOff size={15} />}
            {soundOn ? 'Sound on' : 'Muted'}
          </button>
          {canReadStaffOrders && (
            <button
              type="button"
              onClick={() => void query.refetch()}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        {columns.map(({ status, title, accent, badge, actionLabel, nextStatus, buttonClass, icon: Icon }) => {
          const colTickets = sourceTickets.filter((t) => t.status === status)
          return (
            <section
              key={status}
              className={`flex flex-col rounded-2xl border bg-slate-900/60 p-4 ${accent}`}
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon size={18} className="text-slate-300" />
                  <h2 className="text-base font-extrabold text-white">{title}</h2>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${badge}`}>
                  {colTickets.length}
                </span>
              </div>

              <div className="flex-1 space-y-4">
                {colTickets.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-800 py-14 text-center text-sm text-slate-500">
                    All caught up
                  </div>
                ) : (
                  colTickets.map((order) => {
                    const mins = minutesAgo(order.createdAt, now)
                    const urgent = mins >= 12 && status !== 'READY'
                    return (
                      <article
                        key={order.id}
                        className={`rounded-2xl border bg-slate-900 p-4 shadow-md transition ${
                          urgent ? 'border-red-500/70' : 'border-slate-800'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-lg font-extrabold text-white">#{order.id}</p>
                            <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                              <UtensilsCrossed size={12} />
                              {order.orderType === 'DINE_IN'
                                ? `Table ${order.tableNumber ?? order.tableId ?? '—'}`
                                : 'Takeaway'}
                            </p>
                          </div>
                          <span
                            className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                              urgent
                                ? 'bg-red-500/20 text-red-300'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {mins}m
                          </span>
                        </div>

                        <ul className="mt-4 space-y-2 border-t border-slate-800 pt-3">
                          {order.items.map((item, idx) => (
                            <li key={`${item.menuItemId}-${idx}`} className="text-sm">
                              <div className="flex items-baseline gap-2">
                                <span className="inline-flex min-w-6 justify-center rounded bg-orange-500/20 px-1.5 py-0.5 text-xs font-extrabold text-orange-300">
                                  {item.quantity}
                                </span>
                                <span className="font-semibold text-slate-100">{item.name}</span>
                              </div>
                              {item.specialInstructions && (
                                <p className="ml-8 mt-0.5 text-xs font-medium text-amber-300">
                                  &bull; {item.specialInstructions}
                                </p>
                              )}
                            </li>
                          ))}
                        </ul>

                        {order.notes && (
                          <div className="mt-3 rounded-lg bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-200">
                            Note: {order.notes}
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => void moveTicket(order, nextStatus)}
                          className={`mt-4 w-full min-h-11 rounded-xl text-sm font-extrabold transition active:scale-[0.99] ${buttonClass}`}
                        >
                          {actionLabel}
                        </button>
                      </article>
                    )
                  })
                )}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
