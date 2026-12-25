import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { AuthResponse, Role } from '../types/api'

export interface StoredUser {
  userId: number
  name: string
  email: string
  role: Role
}

interface AuthContextValue {
  user: StoredUser | null
  token: string | null
  isAuthenticated: boolean
  setSession: (response: AuthResponse) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function readStoredUser(): StoredUser | null {
  try {
    const raw = localStorage.getItem('oms_user')
    return raw ? (JSON.parse(raw) as StoredUser) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('oms_token'))
  const [user, setUser] = useState<StoredUser | null>(() => readStoredUser())

  const setSession = useCallback((response: AuthResponse) => {
    const stored: StoredUser = {
      userId: response.userId,
      name: response.name,
      email: response.email,
      role: response.role,
    }
    localStorage.setItem('oms_token', response.token)
    localStorage.setItem('oms_user', JSON.stringify(stored))
    setToken(response.token)
    setUser(stored)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('oms_token')
    localStorage.removeItem('oms_user')
    setToken(null)
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      setSession,
      logout,
    }),
    [token, user, setSession, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
