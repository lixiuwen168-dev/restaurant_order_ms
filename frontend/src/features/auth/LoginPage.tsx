import { AlertCircle, CheckCircle2, Eye, EyeOff, LoaderCircle, UtensilsCrossed } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginApi, registerApi } from '../../api/auth'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { useAuth } from '../../lib/auth'

type Mode = 'login' | 'register'

export function LoginPage() {
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { setSession } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const response =
        mode === 'login'
          ? await loginApi(email.trim(), password)
          : await registerApi(name.trim(), email.trim(), password)
      setSession(response)
      if (response.role === 'KITCHEN') navigate('/kitchen')
      else if (response.role === 'WAITER') navigate('/pos')
      else if (response.role === 'ADMIN' || response.role === 'MANAGER') navigate('/admin')
      else navigate('/menu')
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string; error?: string } } })?.response?.data
          ?.message ||
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Could not reach the server. Please check your credentials and that the backend is running.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-shell grid min-h-[calc(100vh-4rem)] items-center py-10 lg:grid-cols-2 lg:gap-12">
      <div className="hidden lg:block">
        <div className="relative overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-gradient-to-br from-orange-600 via-orange-500 to-amber-500 p-10 text-white shadow-lift">
          <div className="absolute -right-12 -top-12 size-48 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-16 -left-10 size-56 rounded-full bg-amber-300/20 blur-2xl" />
          <div className="relative">
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
              <UtensilsCrossed size={24} />
            </span>
            <h2 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight">
              Every table, ticket, and kitchen screen in sync.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-orange-50/95">
              Sign in with your staff or customer account to place live orders, track kitchen
              progress, and manage daily operations.
            </p>
            <ul className="mt-8 space-y-3 text-sm font-medium text-white/95">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 size={18} className="shrink-0 text-amber-200" />
                Live order submission from customer QR menu
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 size={18} className="shrink-0 text-amber-200" />
                Role-aware redirects to POS, KDS, and Admin
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 size={18} className="shrink-0 text-amber-200" />
                Secure JWT authentication with Spring Security
              </li>
            </ul>
          </div>
        </div>
      </div>

      <Card className="mx-auto w-full max-w-md p-6 sm:p-8">
        <div className="flex rounded-xl bg-[var(--color-surface-muted)] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login')
              setError(null)
            }}
            className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
              mode === 'login'
                ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register')
              setError(null)
            }}
            className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
              mode === 'register'
                ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            Create account
          </button>
        </div>

        <h1 className="mt-6 text-2xl font-extrabold tracking-tight">
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h1>
        <p className="mt-1.5 text-sm text-[var(--color-muted)]">
          {mode === 'login'
            ? 'Enter your email and password to continue.'
            : 'Register as a guest to place orders and track them live.'}
        </p>

        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form className="mt-6 space-y-4" onSubmit={(e) => void handleSubmit(e)}>
          {mode === 'register' && (
            <label className="block text-sm font-semibold">
              Full name
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                className="input-field mt-1.5 font-normal"
                placeholder="Jane Doe"
              />
            </label>
          )}

          <label className="block text-sm font-semibold">
            Email address
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              className="input-field mt-1.5 font-normal"
              placeholder="you@restaurant.com"
            />
          </label>

          <label className="block text-sm font-semibold">
            Password
            <div className="relative mt-1.5">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={mode === 'register' ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                className="input-field pr-11 font-normal"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-[var(--color-muted)] hover:bg-[var(--color-surface-muted)]"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>

          <Button type="submit" disabled={loading} className="mt-2 w-full" size="lg">
            {loading && <LoaderCircle size={18} className="animate-spin" />}
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--color-muted)]">
          Just browsing?{' '}
          <Link className="font-semibold text-brand hover:underline" to="/menu">
            View the menu
          </Link>
        </p>
      </Card>
    </div>
  )
}
