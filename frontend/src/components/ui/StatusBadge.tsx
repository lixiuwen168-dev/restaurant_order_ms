import type { OrderStatus } from '../../types/api'
const styles: Record<OrderStatus, string> = { PENDING: 'bg-amber-100 text-amber-900', PREPARING: 'bg-blue-100 text-blue-900', READY: 'bg-green-100 text-green-900', SERVED: 'bg-slate-100 text-slate-800', CANCELLED: 'bg-red-100 text-red-900' }
export function StatusBadge({ status }: { status: OrderStatus }) { return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${styles[status]}`}>{status.toLowerCase()}</span> }
