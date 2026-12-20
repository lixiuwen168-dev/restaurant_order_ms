import type { ButtonHTMLAttributes } from 'react'
type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' }
export function Button({ variant = 'primary', className = '', ...props }: Props) {
  const base = 'inline-flex min-h-11 items-center justify-center rounded-xl px-4 font-semibold transition focus-visible:outline focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-50'
  const style = variant === 'primary' ? 'bg-brand text-white hover:bg-orange-700' : variant === 'secondary' ? 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50' : 'text-slate-700 hover:bg-slate-100'
  return <button className={`${base} ${style} ${className}`} {...props} />
}
