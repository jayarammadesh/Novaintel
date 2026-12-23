import { useEffect, useMemo, useState } from 'react'
import { apiClient } from '../services/apiClient'
import { AuthContext } from './authStore'

const tokenKey = 'novaintel-auth-token'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState(() => window.localStorage.getItem(tokenKey) ? 'checking' : 'signed-out')

  useEffect(() => {
    if (!window.localStorage.getItem(tokenKey)) return undefined
    apiClient.me().then(({ user: account }) => { setUser(account); setStatus('signed-in') }).catch(() => { window.localStorage.removeItem(tokenKey); setStatus('signed-out') })
    return undefined
  }, [])

  const value = useMemo(() => ({
    user,
    status,
    signIn: async (email, password) => { const result = await apiClient.login({ email, password }); window.localStorage.setItem(tokenKey, result.token); setUser(result.user); setStatus('signed-in') },
    register: async (name, email, password) => { const result = await apiClient.register({ name, email, password }); window.localStorage.setItem(tokenKey, result.token); setUser(result.user); setStatus('signed-in') },
    signOut: () => { window.localStorage.removeItem(tokenKey); setUser(null); setStatus('signed-out') },
  }), [user, status])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
