import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import { HomePage } from '../features/home/HomePage'
import { MenuPage } from '../features/menu/MenuPage'
import { LoginPage } from '../features/auth/LoginPage'
import { OrdersPage, OrderTrackingPage } from '../features/orders/OrdersPage'
import { PosPage } from '../features/pos/PosPage'
import { KitchenPage } from '../features/kitchen/KitchenPage'
import { AdminPage } from '../features/admin/AdminPage'

export const router = createBrowserRouter([
  { element: <AppLayout />, children: [
    { path: '/', element: <HomePage /> }, { path: '/login', element: <LoginPage /> },
    { path: '/menu', element: <MenuPage /> }, { path: '/orders/mine', element: <OrdersPage /> },
    { path: '/orders/:id', element: <OrderTrackingPage /> }, { path: '/pos', element: <PosPage /> },
    { path: '/kitchen', element: <KitchenPage /> }, { path: '/admin/*', element: <AdminPage /> },
    { path: '*', element: <main className="page-shell py-20 text-center"><h1 className="text-3xl font-bold">Page not found</h1><a className="mt-4 inline-block text-brand underline" href="/">Back to home</a></main> }
  ] }
])
