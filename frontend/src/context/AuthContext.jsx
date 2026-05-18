import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

const TOKEN_KEY = 'token'
const USER_KEY = 'user'

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadStoredUser)
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [loading, setLoading] = useState(true)

  const persistUser = useCallback((userData) => {
    if (userData) {
      localStorage.setItem(USER_KEY, JSON.stringify(userData))
      setUser(userData)
    } else {
      localStorage.removeItem(USER_KEY)
      setUser(null)
    }
  }, [])

  const fetchUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) {
      setToken(null)
      persistUser(null)
      setLoading(false)
      return
    }

    try {
      const { data } = await api.get('/auth/me')
      persistUser(data)
    } catch {
      localStorage.removeItem(TOKEN_KEY)
      setToken(null)
      persistUser(null)
    } finally {
      setLoading(false)
    }
  }, [persistUser])

  useEffect(() => {
    fetchUser()
  }, [fetchUser])

  const login = useCallback(
    async (identifier, password) => {
      const ident = identifier.trim()
      const { data } = await api.post('/auth/login', { username: ident, password })
      localStorage.setItem(TOKEN_KEY, data.access_token)
      setToken(data.access_token)
      const { data: userData } = await api.get('/auth/me')
      persistUser(userData)
      return data
    },
    [persistUser],
  )

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    persistUser(null)
  }, [persistUser])

  const hasRole = useCallback(
    (role) => {
      if (!user?.role) return false
      if (Array.isArray(role)) return role.includes(user.role)
      return user.role === role
    },
    [user],
  )

  const isAuthenticated = Boolean(token && user)

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated,
      login,
      logout,
      hasRole,
    }),
    [user, token, loading, isAuthenticated, hasRole, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
