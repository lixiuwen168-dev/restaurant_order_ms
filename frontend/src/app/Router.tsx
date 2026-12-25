import { ArrowLeft, Compass } from 'lucide-react'
import { createBrowserRouter, Link } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import { Card } from '../components/ui/Card'
import { AdminPage } from '../features/admin/AdminPage'
import { LoginPage } from '../features/auth/LoginPage'
import { HomePage } from '../features/home/HomePage'
import { KitchenPage } from '../features/kitchen/KitchenPage'
import { MenuPage } from '../features/menu/MenuPage'
import { OrdersPage, OrderTrackingPage } from '../features/orders/OrdersPage'
import { PosPage } from '../features/pos/PosPage'

function NotFoundPage() {
  return (
    <main className="page-shell grid min-h-[calc(100vh-10rem)] place-items-center py-12">
      <Card className="w-full max-w-md p-8 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[var(--color-brand-soft)] text-brand">
          <Compass size={28} />
        </span>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-brand">Error 404</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Page not found</h1>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          The screen you are looking for does not exist or may have moved.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand-hover"
        >
          <ArrowLeft size={16} />
          Back to home
        </Link>
      </Card>
    </main>
  )
}

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/menu', element: <MenuPage /> },
      { path: '/orders/mine', element: <OrdersPage /> },
      { path: '/orders/:id', element: <OrderTrackingPage /> },
      { path: '/pos', element: <PosPage /> },
      { path: '/kitchen', element: <KitchenPage /> },
      { path: '/admin/*', element: <AdminPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
