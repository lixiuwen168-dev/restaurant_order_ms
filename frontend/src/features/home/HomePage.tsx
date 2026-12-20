import { ArrowRight, ChefHat, ClipboardList, LayoutDashboard, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'

const areas = [
  { to: '/menu', title: 'Customer menu', detail: 'Browse dishes and start an order', icon: ShoppingBag },
  { to: '/orders/mine', title: 'Order tracking', detail: 'Follow the order journey', icon: ClipboardList },
  { to: '/pos', title: 'Waiter point of sale', detail: 'Build tickets and manage tables', icon: LayoutDashboard },
  { to: '/kitchen', title: 'Kitchen display', detail: 'See incoming kitchen tickets', icon: ChefHat },
  { to: '/admin', title: 'Admin dashboard', detail: 'Menu, staff, tables and reports', icon: LayoutDashboard }
]
export function HomePage() { return <div className="page-shell py-12 sm:py-20"><div className="max-w-2xl"><p className="font-bold uppercase tracking-[.18em] text-brand">Restaurant workspace</p><h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">A smoother service starts here.</h1><p className="mt-4 text-lg text-[var(--color-muted)]">Choose an area to preview the application structure. Sign in and role-based access will connect these screens to the restaurant API.</p></div><div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{areas.map(({ to, title, detail, icon: Icon }) => <Link to={to} key={to} className="group"><Card className="h-full transition group-hover:-translate-y-1 group-hover:border-orange-300"><Icon className="text-brand" size={24} /><h2 className="mt-5 text-lg font-bold">{title}</h2><p className="mt-1 text-sm text-[var(--color-muted)]">{detail}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand">Open screen <ArrowRight size={16} /></span></Card></Link>)}</div></div> }
