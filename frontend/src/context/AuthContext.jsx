import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as api from '../api/endpoints'
import { getToken, setToken as persistToken, registerUnauthorizedHandler } from '../api/client'

const USER_KEY = 'mathflow_user'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getToken())
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const persistUser = useCallback((nextUser) => {
    setUser(nextUser)
    if (nextUser) {
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser))
    } else {
      localStorage.removeItem(USER_KEY)
    }
  }, [])

  const clearSession = useCallback(() => {
    persistToken(null)
    setToken(null)
    persistUser(null)
  }, [persistUser])

  useEffect(() => {
    registerUnauthorizedHandler(clearSession)
  }, [clearSession])

  const signup = useCallback(
    async ({ email, password, grade, displayName, hobbyPreference }) => {
      setLoading(true)
      setError(null)
      try {
        const { data } = await api.signup({ email, password, grade, displayName, hobbyPreference })
        persistToken(data.token)
        setToken(data.token)
        persistUser(data.user)
        return data.user
      } catch (err) {
        const message = err.response?.data?.message || 'Sign up failed. Please try again.'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    [persistUser]
  )

  const login = useCallback(
    async ({ email, password }) => {
      setLoading(true)
      setError(null)
      try {
        const { data } = await api.login({ email, password })
        persistToken(data.token)
        setToken(data.token)
        persistUser(data.user)
        return data.user
      } catch (err) {
        const message = err.response?.data?.message || 'Invalid email or password.'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    [persistUser]
  )

  const logout = useCallback(async () => {
    try {
      await api.logout()
    } catch {
      // ignore network errors on logout — clear local session regardless
    } finally {
      clearSession()
    }
  }, [clearSession])

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token),
      loading,
      error,
      signup,
      login,
      logout,
    }),
    [user, token, loading, error, signup, login, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
