import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import axios from 'axios'
import { api, getErrorMessage } from '../lib/api'
import type { AuthResponse, User } from '../types'
import { AuthContext } from './context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(() => Boolean(sessionStorage.getItem('access_token')))
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    let active = true
    const token = sessionStorage.getItem('access_token')

    if (!token) return

    api.get<{ user: User }>('/auth/me')
      .then(({ data }) => {
        if (active) setUser(data.user)
      })
      .catch((error: unknown) => {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          sessionStorage.removeItem('access_token')
        } else if (active) {
          setAuthError(getErrorMessage(error))
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function authenticate(path: string, payload: Record<string, string>) {
    const { data } = await api.post<AuthResponse>(path, payload)
    sessionStorage.setItem('access_token', data.token)
    setAuthError('')
    setUser(data.user)
  }

  async function login(email: string, password: string) {
    await authenticate('/auth/login', { email, password })
  }

  async function register(name: string, email: string, password: string, confirmation: string) {
    await authenticate('/auth/register', {
      name,
      email,
      password,
      password_confirmation: confirmation,
    })
  }

  async function logout() {
    try {
      await api.post('/auth/logout')
    } finally {
      sessionStorage.removeItem('access_token')
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, authError, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
