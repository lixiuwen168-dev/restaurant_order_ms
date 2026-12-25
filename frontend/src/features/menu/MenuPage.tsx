import { useQuery } from '@tanstack/react-query'
import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getMenu } from '../../api/menu'
import { createOrder } from '../../api/orders'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { useAuth } from '../../lib/auth'
import { formatCurrency } from '../../lib/format'

export function MenuPage() {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState<number | 'all'>('all')
  const [cart, setCart] = useState<Record<number, number>>({})
  const [cartOpen, setCartOpen] = useState(false)
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [orderPlacedId, setOrderPlacedId] = useState<number | null>(null)

  const tableParam = new URLSearchParams(window.location.search).get('table')
  const tableId = tableParam && !Number.isNaN(Number(tableParam)) ? Number(tableParam) : null
  const [orderType, setOrderType] = useState<'DINE_IN' | 'TAKEAWAY'>(
    tableId ? 'DINE_IN' : 'TAKEAWAY',
  )

  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const menu = useQuery({ queryKey: ['menu'], queryFn: getMenu })

  const allItems = useMemo(
    () => (menu.data ?? []).flatMap((category) => category.items),
    [menu.data],
  )

  const categories = useMemo(
    () =>
      (menu.data ?? [])
        .filter((category) => activeCategory === 'all' || category.id === activeCategory)
        .map((category) => ({
          ...category,
          items: category.items.filter((item) =>
            `${item.name} ${item.description ?? ''} ${item.dietaryTags.join(' ')}`
              .toLowerCase()
              .includes(search.toLowerCase()),
          ),
        }))
        .filter((category) => category.items.length > 0),
    [menu.data, search, activeCategory],
  )

  const cartLines = useMemo(
    () =>
      Object.entries(cart)
        .filter(([, qty]) => qty > 0)
        .map(([id, qty]) => {
          const item = allItems.find((i) => i.id === Number(id))
          return item ? { item, quantity: qty } : null
        })
        .filter((x): x is { item: (typeof allItems)[number]; quantity: number } => Boolean(x)),
    [cart, allItems],
  )

  const count = cartLines.reduce((sum, line) => sum + line.quantity, 0)
  const total = cartLines.reduce((sum, line) => sum + line.item.price * line.quantity, 0)

  const updateQty = (id: number, delta: number) => {
    setCart((current) => {
      const next = Math.max(0, (current[id] ?? 0) + delta)
      if (next === 0) {
        const copy = { ...current }
        delete copy[id]
        return copy
      }
      return { ...current, [id]: next }
    })
  }

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    setSubmitting(true)
    setSubmitError(null)
    try {
      const created = await createOrder({
        orderType,
        tableId: orderType === 'DINE_IN' ? tableId : null,
        notes: notes.trim() || undefined,
        items: cartLines.map(({ item, quantity }) => ({
          menuItemId: item.id,
          quantity,
        })),
      })
      setCart({})
      setNotes('')
      setOrderPlacedId(created.id)
      setCartOpen(false)
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not place your order. Please verify the backend is running and try again.'
      setSubmitError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page-shell pb-28 pt-8 sm:pt-12">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-brand-soft)] px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-brand">
            <UtensilsCrossed size={13} />
            {tableId ? `Table ${tableId} · Dine-in` : 'Fresh from our kitchen'}
          </span>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight">Our menu</h1>
          <p className="mt-1.5 text-sm text-[var(--color-muted)]">
            {tableId
              ? 'Add dishes to your table ticket and send straight to the kitchen.'
              : 'Browse dishes, filter by category, and order for dine-in or takeaway.'}
          </p>
        </div>

        <label className="relative flex min-h-12 w-full items-center gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 shadow-sm sm:max-w-xs">
          <Search size={18} className="shrink-0 text-[var(--color-muted)]" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search dishes or dietary tags..."
            aria-label="Search menu"
            className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--color-muted)]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="rounded-md p-1 text-[var(--color-muted)] hover:bg-[var(--color-surface-muted)]"
            >
              <X size={15} />
            </button>
          )}
        </label>
      </div>

      {orderPlacedId && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={20} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="font-bold">Order #{orderPlacedId} sent to the kitchen!</p>
              <p className="text-xs opacity-90">You can follow its live status anytime.</p>
            </div>
          </div>
          <Link
            to={`/orders/${orderPlacedId}`}
            className="rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
          >
            Track order
          </Link>
        </div>
      )}

      {menu.isSuccess && (menu.data ?? []).length > 0 && (
        <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeCategory === 'all'
                ? 'bg-brand text-white shadow-sm'
                : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            All dishes
          </button>
          {(menu.data ?? []).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeCategory === cat.id
                  ? 'bg-brand text-white shadow-sm'
                  : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              {cat.name}
              <span className="ml-1.5 opacity-70">{cat.items.length}</span>
            </button>
          ))}
        </div>
      )}

      {menu.isPending && (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading menu">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-card border border-[var(--color-border)] bg-[var(--color-surface)]"
            />
          ))}
        </div>
      )}

      {menu.isError && (
        <Card className="mt-8 border-red-200 dark:border-red-900/60">
          <div className="flex flex-wrap items-start gap-3">
            <AlertCircle className="mt-0.5 shrink-0 text-red-600" />
            <div className="flex-1">
              <h2 className="font-bold">Menu could not be loaded</h2>
              <p className="mt-1 text-sm text-[var(--color-muted)]">
                Check that the backend API and PostgreSQL database are running, then retry.
              </p>
              <Button className="mt-4" onClick={() => void menu.refetch()}>
                Try again
              </Button>
            </div>
          </div>
        </Card>
      )}

      {menu.isSuccess && categories.length === 0 && (
        <Card className="mt-8 py-14 text-center">
          <ShoppingBag className="mx-auto text-[var(--color-muted)]" size={32} />
          <h2 className="mt-3 text-lg font-bold">
            {search ? 'No dishes match your search' : 'The menu is being prepared'}
          </h2>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            {search ? 'Try another keyword or clear your search filter.' : 'Please check back soon.'}
          </p>
          {search && (
            <Button variant="secondary" className="mt-4" onClick={() => setSearch('')}>
              Clear search
            </Button>
          )}
        </Card>
      )}

      {menu.isSuccess && categories.length > 0 && (
        <div className="mt-8 space-y-10">
          {categories.map((category) => (
            <section key={category.id} aria-labelledby={`category-${category.id}`}>
              <div className="mb-4 flex items-center justify-between">
                <h2 id={`category-${category.id}`} className="text-2xl font-extrabold tracking-tight">
                  {category.name}
                </h2>
                <span className="text-xs font-semibold text-[var(--color-muted)]">
                  {category.items.length} {category.items.length === 1 ? 'dish' : 'dishes'}
                </span>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {category.items.map((item) => {
                  const qty = cart[item.id] ?? 0
                  const soldOut = item.stockQuantity === 0
                  return (
                    <Card
                      key={item.id}
                      className="group flex flex-col overflow-hidden p-0 transition-all hover:-translate-y-0.5 hover:shadow-lift"
                    >
                      <div className="relative h-36 overflow-hidden bg-gradient-to-br from-orange-100 via-amber-50 to-emerald-50 dark:from-slate-800 dark:via-slate-800/80 dark:to-orange-950/40">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-orange-400/70">
                            <UtensilsCrossed size={34} />
                          </div>
                        )}
                        <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-extrabold text-brand shadow-sm dark:bg-slate-900/90">
                          {formatCurrency(item.price)}
                        </span>
                        {soldOut && (
                          <span className="absolute left-3 top-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-bold text-white">
                            Sold out
                          </span>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="text-lg font-bold text-[var(--color-ink)]">{item.name}</h3>
                        {item.description && (
                          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[var(--color-muted)]">
                            {item.description}
                          </p>
                        )}
                        {(item.dietaryTags.length > 0 || item.allergens.length > 0) && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {item.dietaryTags.map((tag) => (
                              <span
                                key={`diet-${tag}`}
                                className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-300"
                              >
                                {tag}
                              </span>
                            ))}
                            {item.allergens.map((tag) => (
                              <span
                                key={`allergen-${tag}`}
                                className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-950 dark:bg-amber-500/15 dark:text-amber-300"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="mt-auto flex items-center justify-between pt-5">
                          <span className="text-xs font-medium text-[var(--color-muted)]">
                            {soldOut
                              ? 'Currently unavailable'
                              : item.stockQuantity !== null
                                ? `${item.stockQuantity} left`
                                : 'Available'}
                          </span>
                          {qty > 0 ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                aria-label={`Remove one ${item.name}`}
                                onClick={() => updateQty(item.id, -1)}
                                className="grid size-9 place-items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-muted)]"
                              >
                                <Minus size={15} />
                              </button>
                              <span className="w-6 text-center text-sm font-bold">{qty}</span>
                              <button
                                type="button"
                                aria-label={`Add one ${item.name}`}
                                onClick={() => updateQty(item.id, 1)}
                                className="grid size-9 place-items-center rounded-lg bg-brand text-white hover:bg-brand-hover"
                              >
                                <Plus size={15} />
                              </button>
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              disabled={soldOut}
                              onClick={() => updateQty(item.id, 1)}
                            >
                              <Plus size={15} />
                              Add
                            </Button>
                          )}
                        </div>
                      </div>
                    </Card>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {count > 0 && (
        <div className="fixed inset-x-0 bottom-4 z-30 px-4">
          <div className="page-shell flex max-w-2xl items-center justify-between gap-4 rounded-2xl border border-orange-200 bg-slate-900 p-3.5 text-white shadow-lift dark:border-slate-700">
            <div className="flex items-center gap-3 pl-1">
              <span className="grid size-10 place-items-center rounded-xl bg-brand text-sm font-extrabold">
                {count}
              </span>
              <div>
                <p className="text-sm font-bold">
                  {count} {count === 1 ? 'item' : 'items'} in cart
                </p>
                <p className="text-xs text-slate-300">{formatCurrency(total)}</p>
              </div>
            </div>
            <Button onClick={() => setCartOpen(true)}>
              <ShoppingBag size={16} />
              View cart
            </Button>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs">
          <div
            className="flex h-full w-full max-w-md flex-col border-l border-[var(--color-border)] bg-[var(--color-surface)] shadow-lift"
            role="dialog"
            aria-label="Your order cart"
          >
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
              <div>
                <h2 className="text-lg font-extrabold">Your order</h2>
                <p className="text-xs text-[var(--color-muted)]">
                  {count} {count === 1 ? 'item' : 'items'} selected
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
                className="grid size-9 place-items-center rounded-xl hover:bg-[var(--color-surface-muted)]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <div className="flex rounded-xl bg-[var(--color-surface-muted)] p-1">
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
                    {type === 'DINE_IN'
                      ? `Dine-in${tableId ? ` (Table ${tableId})` : ''}`
                      : 'Takeaway'}
                  </button>
                ))}
              </div>

              {cartLines.map(({ item, quantity }) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{item.name}</p>
                    <p className="text-xs text-[var(--color-muted)]">
                      {formatCurrency(item.price)} each
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, -1)}
                      className="grid size-8 place-items-center rounded-lg border border-[var(--color-border)]"
                    >
                      {quantity === 1 ? <Trash2 size={14} /> : <Minus size={14} />}
                    </button>
                    <span className="w-6 text-center text-sm font-bold">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, 1)}
                      className="grid size-8 place-items-center rounded-lg bg-brand text-white"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              ))}

              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
                Order notes
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="No onions, extra chili on the side..."
                  className="input-field mt-1.5 min-h-[76px] resize-none py-2.5 text-sm font-normal normal-case tracking-normal"
                />
              </label>

              {submitError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                  {submitError}
                </div>
              )}
            </div>

            <div className="border-t border-[var(--color-border)] p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[var(--color-muted)]">Subtotal</span>
                <span className="text-lg font-extrabold">{formatCurrency(total)}</span>
              </div>
              <Button
                className="mt-4 w-full"
                size="lg"
                disabled={submitting || cartLines.length === 0}
                onClick={() => void handleCheckout()}
              >
                {submitting && <LoaderCircle size={17} className="animate-spin" />}
                {isAuthenticated ? 'Place order' : 'Sign in to place order'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {menu.isFetching && !menu.isPending && (
        <span className="sr-only">
          <LoaderCircle /> Refreshing menu
        </span>
      )}
    </div>
  )
}
