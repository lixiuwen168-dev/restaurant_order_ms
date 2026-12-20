export const formatCurrency = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
export const formatRelativeTime = (date: string | Date) => {
  const seconds = Math.round((new Date(date).getTime() - Date.now()) / 1000)
  return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(Math.round(seconds / 60), 'minute')
}
