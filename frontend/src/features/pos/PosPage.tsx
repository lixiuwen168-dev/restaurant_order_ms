import { useQuery } from '@tanstack/react-query'
import {
  CheckCircle2,
  Minus,
  Plus,
  Search,
  Send,
  Trash2,
  Users,
  UtensilsCrossed,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { getMenu } from '../../api/menu'
import { createOrder } from '../../api/orders'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { useAuth } from '../../lib/auth'
import { formatCurrency } from '../../lib/format'
import type { TableStatus } from '../../types/api'

interface FloorTable {
  id: number
  number: number
  seats: number
  status: TableStatus
}

const floorTables: FloorTable[] = [
  { id: 1, number: 1, seats: 2, status: 'AVAILABLE' },
  { id: 2, number: 2, seats: 4, status: 'OCCUPIED' },
  { id: 3, number: 3, seats: 4, status: 'AVAILABLE' },
  { id: 4, number: 4, seats: 6, status: 'OCCUPIED' },
  { id: 5, number: 5, seats: 2, status: 'RESERVED' },
  { id: 6, number: 6, seats: 8, status: 'AVAILABLE' },
  { id: 7, number: 7, seats: 4, status: 'AVAILABLE' },
  { id: 8, number: 8, seats: 6, status: 'RESERVED' },
]

const fallbackMenu = [
  { id: 101, name: 'Grilled Lemongrass Chicken', category: 'Mains', price: 11.5 },
  { id: 102, name: 'Crispy Beef Lok Lak', category: 'Mains', price: 13.5 },
  { id: 103, name: 'Amok Fish Curry', category: 'Mains', price: 14.0 },
  { id: 104, name: 'Fresh Spring Rolls', category: 'Starters', price: 4.5 },
  { id: 105, name: 'Green Mango Salad', category: 'Starters', price: 6.0 },
  { id: 106, name: 'Iced Jasmine Tea', category: 'Drinks', price: 3.25 },
  { id: 107, name: 'Lime Soda', category: 'Drinks', price: 3.0 },
  { id: 108, name: 'Mango Sticky Rice', category: 'Desserts', price: 5.5 },
]

const tableStyles: Record<TableStatus, string> = {
  AVAILABLE: 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-700/60 dark:bg-emerald-950/30 dark:text-emerald-200',
  OCCUPIED: 'border-orange-200 bg-orange-50/70 text-orange-900 dark:border-orange-700/60 dark:bg-orange-950/30 dark:text-orange-200',
  RESERVED: 'border-purple-200 bg-purple-50/70 text-purple-900 dark:border-purple-700/60 dark:bg-purple-950/30 dark:text-purple-200',
}

export function PosPage() {
  const [selectedTable, setSelectedTable] = useState<number>(1)
  const [orderType, setOrderType] = useState<'DINE_IN' | 'TAKEAWAY'>('DINE_IN')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [discount, setDiscount] = useState('0')
  const [notes, setNotes] = useState('')
  const [ticket, setTicket] = useState<Record<number, number>>({})
  const [toast, setToast] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  const { isAuthenticated } = useAuth()
  const menuQuery = useQuery({ queryKey: ['menu'], queryFn: getMenu })

  const items = useMemo(() => {
    if (menuQuery.data && menuQuery.data.length > 0) {
      return menuQuery.data.flatMap((c) =>
        c.items.map((item) => ({
          id: item.id,
          name: item.name,
          category: c.name,
          price: item.price,
        })),
      )
    }
    return fallbackMenu
  }, [menuQuery.data])

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(items.map((i) => i.category)))],
    [items],
  )

  const filteredItems = useMemo(
    () =>
      items.filter(
        (item) =>
          (category === 'All' || item.category === category) &&
          item.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [items, category, search],
  )

  const lines = useMemo(
    () =>
      Object.entries(ticket)
        .filter(([, qty]) => qty > 0)
        .map(([id, qty]) => {
          const item = items.find((i) => i.id === Number(id))
          return item ? { item, quantity: qty } : null
        })
        .filter((x): x is { item: (typeof items)[number]; quantity: number } => Boolean(x)),
    [ticket, items],
  )

  const subtotal = lines.reduce((sum, l) => sum + l.item.price * l.quantity, 0)
  const discountVal = Math.min(subtotal, Math.max(0, Number(discount) || 0))
  const total = Math.max(0, subtotal - discountVal)

  const adjust = (id: number, delta: number) => {
    setTicket((curr) => {
      const next = Math.max(0, (curr[id] ?? 0) + delta)
      if (next === 0) {
        const copy = { ...curr }
        delete copy[id]
        return copy
      }
      return { ...curr, [id]: next }
    })
  }

  const sendTicket = async () => {
    if (lines.length === 0) return
    setSending(true)
    setToast(null)
    try {
      if (isAuthenticated && menuQuery.data && menuQuery.data.length > 0) {
        const created = await createOrder({
          orderType,
          tableId: orderType === 'DINE_IN' ? selectedTable : null,
          discountAmount: discountVal,
          notes: notes.trim() || undefined,
          items: lines.map(({ item, quantity }) => ({ menuItemId: item.id, quantity })),
        })
        setToast(`Ticket #${created.id} sent to kitchen!`)
      } else {
        setToast(
          `Preview ticket for ${orderType === 'DINE_IN' ? `Table ${selectedTable}` : 'Takeaway'} (${formatCurrency(total)}) prepared.`,
        )
      }
      setTicket({})
      setNotes('')
      setDiscount('0')
    } catch {
      setToast('Could not send order to backend. Please check login role and API status.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="page-shell py-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
            <UtensilsCrossed size={13} />
            Waiter Point of Sale
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Service Workspace</h1>
        </div>
        {toast && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-900 dark:border-emerald-700/60 dark:bg-emerald-950/40 dark:text-emerald-200">
            <CheckCircle2 size={17} />
            {toast}
          </div>
        )}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-extrabold">Dining Tables</h2>
              <div className="flex flex-wrap gap-3 text-xs font-semibold text-[var(--color-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-emerald-500" /> Available
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-orange-500" /> Occupied
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-purple-500" /> Reserved
                </span>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {floorTables.map((t) => {
                const active = orderType === 'DINE_IN' && selectedTable === t.number
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setOrderType('DINE_IN')
                      setSelectedTable(t.number)
                    }}
                    className={`rounded-2xl border p-3.5 text-left transition-all ${tableStyles[t.status]} ${
                      active ? 'ring-2 ring-brand ring-offset-2 dark:ring-offset-slate-900' : 'hover:opacity-90'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold">T{t.number}</span>
                      <span className="inline-flex items-center gap-1 text-xs opacity-80">
                        <Users size={12} /> {t.seats}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] font-bold uppercase tracking-wider opacity-85">
                      {t.status}
                    </p>
                  </button>
                )
              })}
            </div>
          </Card>

          <Card>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="no-scrollbar flex gap-2 overflow-x-auto">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      category === cat
                        ? 'bg-brand text-white'
                        : 'bg-[var(--color-surface-muted)] text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <label className="relative flex min-h-10 items-center gap-2 rounded-xl border border-[var(--color-border)] px-3 sm:w-56">
                <Search size={15} className="text-[var(--color-muted)]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Quick find..."
                  className="w-full bg-transparent text-sm outline-none"
                />
              </label>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filteredItems.map((item) => {
                const count = ticket[item.id] ?? 0
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => adjust(item.id, 1)}
                    className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:border-brand hover:shadow-sm ${
                      count > 0
                        ? 'border-brand bg-[var(--color-brand-soft)]'
                        : 'border-[var(--color-border)] bg-[var(--color-surface)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-bold leading-snug">{item.name}</span>
                      {count > 0 && (
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand text-xs font-bold text-white">
                          {count}
                        </span>
                      )}
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="text-[var(--color-muted)]">{item.category}</span>
                      <span className="font-extrabold text-brand">
                        {formatCurrency(item.price)}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </Card>
        </div>

        <Card className="flex h-fit flex-col lg:sticky lg:top-20 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Current Ticket</h2>
            {lines.length > 0 && (
              <button
                type="button"
                onClick={() => setTicket({})}
                className="text-xs font-semibold text-red-600 hover:underline"
              >
                Clear
              </button>
            )}
          </div>

          <div className="mt-3 flex rounded-xl bg-[var(--color-surface-muted)] p-1">
            {(['DINE_IN', 'TAKEAWAY'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setOrderType(type)}
                className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
                  orderType === type
                    ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                    : 'text-[var(--color-muted)]'
                }`}
              >
                {type === 'DINE_IN' ? `Dine-in · T${selectedTable}` : 'Takeaway'}
              </button>
            ))}
          </div>

          <div className="mt-4 max-h-72 space-y-2.5 overflow-y-auto pr-1">
            {lines.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--color-border)] py-10 text-center text-sm text-[var(--color-muted)]">
                Tap menu items to build this ticket.
              </div>
            ) : (
              lines.map(({ item, quantity }) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] p-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{item.name}</p>
                    <p className="text-xs text-[var(--color-muted)]">
                      {formatCurrency(item.price * quantity)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => adjust(item.id, -1)}
                      className="grid size-7 place-items-center rounded-lg border border-[var(--color-border)]"
                    >
                      {quantity === 1 ? <Trash2 size={13} /> : <Minus size={13} />}
                    </button>
                    <span className="w-6 text-center text-xs font-bold">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => adjust(item.id, 1)}
                      className="grid size-7 place-items-center rounded-lg bg-brand text-white"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-4 space-y-3 border-t border-[var(--color-border)] pt-4">
            <label className="block text-xs font-semibold text-[var(--color-muted)]">
              Discount ($)
              <input
                type="number"
                min="0"
                step="0.5"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="input-field mt-1 min-h-10 text-sm"
              />
            </label>
            <label className="block text-xs font-semibold text-[var(--color-muted)]">
              Kitchen notes
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Allergies, pacing..."
                className="input-field mt-1 min-h-10 text-sm"
              />
            </label>
          </div>

          <div className="mt-4 space-y-1.5 border-t border-[var(--color-border)] pt-4 text-sm">
            <div className="flex justify-between text-[var(--color-muted)]">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            {discountVal > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Discount</span>
                <span>&minus;{formatCurrency(discountVal)}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-1">
              <span className="font-bold">Total</span>
              <span className="text-xl font-extrabold">{formatCurrency(total)}</span>
            </div>
          </div>

          <Button
            className="mt-4 w-full"
            size="lg"
            disabled={lines.length === 0 || sending}
            onClick={() => void sendTicket()}
          >
            <Send size={16} />
            Send to Kitchen
          </Button>
        </Card>
      </div>
    </div>
  )
}
