// =============================================================================
// AuthContext — single source of truth for the signed-in user + tokens
// =============================================================================
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, tokens } from '../../smartseason-frontend/src/api/client.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Restore session if a token exists on mount
  useEffect(() => {
    if (!tokens.access) { setLoading(false); return }
    api.me()
      .then(setUser)
      .catch(() => tokens.clear())
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email, password) => {
    const data = await api.login({ email, password })
    tokens.set({ access: data.access, refresh: data.refresh })
    const me = await api.me()
    setUser(me)
    return me
  }, [])

  const register = useCallback(async (full_name, email, password, role = 'field_agent') => {
    await api.register({ full_name, email, password, role })
    return login(email, password)
  }, [login])

  const logout = useCallback(async () => {
    try { if (tokens.refresh) await api.logout(tokens.refresh) } catch { /* ignore */ }
    tokens.clear()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const v = useContext(AuthContext)
  if (!v) throw new Error('useAuth must be used inside <AuthProvider>')
  return v
}
