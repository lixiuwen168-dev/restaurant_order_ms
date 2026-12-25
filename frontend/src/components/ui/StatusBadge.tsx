import type { OrderStatus } from '../../types/api'

const styles: Record<OrderStatus, { pill: string; dot: string; label: string }> = {
  PENDING: {
    pill: 'bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300',
    dot: 'bg-amber-500',
    label: 'Pending',
  },
  PREPARING: {
    pill: 'bg-blue-100 text-blue-900 dark:bg-blue-500/15 dark:text-blue-300',
    dot: 'bg-blue-500 animate-pulse',
    label: 'Preparing',
  },
  READY: {
    pill: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-300',
    dot: 'bg-emerald-500',
    label: 'Ready',
  },
  SERVED: {
    pill: 'bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300',
    dot: 'bg-slate-400',
    label: 'Served',
  },
  CANCELLED: {
    pill: 'bg-red-100 text-red-900 dark:bg-red-500/15 dark:text-red-300',
    dot: 'bg-red-500',
    label: 'Cancelled',
  },
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  const s = styles[status]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${s.pill}`}
    >
      <span className={`size-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {s.label}
    </span>
  )
}
