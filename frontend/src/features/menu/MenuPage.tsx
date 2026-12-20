import { useQuery } from '@tanstack/react-query'
import { AlertCircle, LoaderCircle, Search, ShoppingBag } from 'lucide-react'
import { useMemo, useState } from 'react'
import { getMenu } from '../../api/menu'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { formatCurrency } from '../../lib/format'

export function MenuPage() {
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState<Record<number, number>>({})
  const tableId = new URLSearchParams(window.location.search).get('table')
  const menu = useQuery({ queryKey: ['menu'], queryFn: getMenu })
  const categories = useMemo(() => (menu.data ?? []).map((category) => ({
    ...category,
    items: category.items.filter((item) => `${item.name} ${item.description ?? ''} ${item.dietaryTags.join(' ')}`.toLowerCase().includes(search.toLowerCase()))
  })).filter((category) => category.items.length > 0), [menu.data, search])
  const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0)
  const total = (menu.data ?? []).flatMap((category) => category.items).reduce((sum, item) => sum + item.price * (cart[item.id] ?? 0), 0)

  return <div className="page-shell pb-28 pt-8 sm:pt-12">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-bold uppercase tracking-[.16em] text-brand">Fresh from our kitchen</p><h1 className="mt-2 text-4xl font-extrabold">Our menu</h1><p className="mt-2 text-[var(--color-muted)]">{tableId ? `Ordering for table ${tableId}` : 'Browse the menu for takeaway'}</p></div><label className="flex min-h-12 w-full items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 sm:max-w-xs"><Search size={18} className="text-[var(--color-muted)]" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search dishes" aria-label="Search menu" className="w-full bg-transparent outline-none" /></label></div>
    {menu.isPending && <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading menu">{[1,2,3,4,5,6].map((i) => <div key={i} className="h-48 animate-pulse rounded-card border border-[var(--color-border)] bg-[var(--color-surface)]" />)}</div>}
    {menu.isError && <Card className="mt-8 border-red-200"><div className="flex items-start gap-3"><AlertCircle className="mt-1 shrink-0 text-red-600" /><div className="flex-1"><h2 className="font-bold">Menu could not be loaded</h2><p className="mt-1 text-sm text-[var(--color-muted)]">Check that the backend is running and connected to PostgreSQL, then retry.</p><Button className="mt-4" onClick={() => void menu.refetch()}>Try again</Button></div></div></Card>}
    {menu.isSuccess && categories.length === 0 && <Card className="mt-8 py-12 text-center"><ShoppingBag className="mx-auto text-[var(--color-muted)]" /><h2 className="mt-3 font-bold">{search ? 'No dishes match your search' : 'The menu is being prepared'}</h2><p className="mt-1 text-sm text-[var(--color-muted)]">{search ? 'Try another dish or clear your search.' : 'Please check back soon.'}</p></Card>}
    {menu.isSuccess && <div className="mt-8 space-y-10">{categories.map((category) => <section key={category.id} aria-labelledby={`category-${category.id}`}><h2 id={`category-${category.id}`} className="mb-4 text-2xl font-bold">{category.name}</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{category.items.map((item) => <Card key={item.id} className="flex min-h-48 flex-col"><div className="flex-1"><div className="flex items-start justify-between gap-3"><h3 className="text-lg font-bold">{item.name}</h3><span className="whitespace-nowrap font-bold text-brand">{formatCurrency(item.price)}</span></div>{item.description && <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">{item.description}</p>}{(item.dietaryTags.length > 0 || item.allergens.length > 0) && <div className="mt-3 flex flex-wrap gap-2">{item.dietaryTags.map((tag) => <span key={`diet-${tag}`} className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-900">{tag}</span>)}{item.allergens.map((tag) => <span key={`allergen-${tag}`} className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-950">Contains {tag}</span>)}</div>}</div><div className="mt-5 flex items-center justify-between"><span className="text-sm text-[var(--color-muted)]">{item.stockQuantity === 0 ? 'Sold out' : 'Available'}</span>{(cart[item.id] ?? 0) > 0 ? <div className="flex min-h-11 items-center gap-3"><button aria-label={`Remove one ${item.name}`} onClick={() => setCart((current) => ({ ...current, [item.id]: Math.max(0, (current[item.id] ?? 0) - 1) }))} className="size-11 rounded-lg border border-[var(--color-border)] text-xl">−</button><span className="w-5 text-center font-bold">{cart[item.id]}</span><button aria-label={`Add one ${item.name}`} onClick={() => setCart((current) => ({ ...current, [item.id]: (current[item.id] ?? 0) + 1 }))} className="size-11 rounded-lg bg-brand text-xl text-white">+</button></div> : <Button disabled={item.stockQuantity === 0} onClick={() => setCart((current) => ({ ...current, [item.id]: 1 }))}>Add</Button>}</div></Card>)}</div></section>)}</div>}
    {count > 0 && <div className="fixed inset-x-0 bottom-0 z-10 border-t border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-soft"><div className="page-shell flex items-center justify-between gap-4"><div><p className="font-bold">{count} {count === 1 ? 'item' : 'items'}</p><p className="text-sm text-[var(--color-muted)]">{formatCurrency(total)}</p></div><Button onClick={() => window.alert('Cart checkout will be connected after order creation is implemented.')}>View cart</Button></div></div>}
    {menu.isFetching && !menu.isPending && <span className="sr-only"><LoaderCircle />Refreshing menu</span>}
  </div>
}
