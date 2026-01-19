import React, { createContext, useContext, useEffect, useState } from 'react'

// Minimal auth context to share auth state across the app without side effects.
const AuthContext = createContext(null)

const safeParseUser = () => {
  const token = localStorage.getItem('token')
  const rawUser = localStorage.getItem('user')
  if (!token || !rawUser) return { token: null, user: null }

  try {
    return { token, user: JSON.parse(rawUser) }
  } catch (err) {
    // Corrupt storage caused runtime errors/white screen previously; clear and reset.
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    return { token: null, user: null }
  }
}

export const AuthProvider = ({ children }) => {
  const [{ token, user, ready }, setAuth] = useState({ token: null, user: null, ready: false })

  useEffect(() => {
    const initial = safeParseUser()
    setAuth({ ...initial, ready: true })
  }, [])

  const login = (nextToken, nextUser) => {
    localStorage.setItem('token', nextToken)
    localStorage.setItem('user', JSON.stringify(nextUser))
    setAuth({ token: nextToken, user: nextUser, ready: true })
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setAuth({ token: null, user: null, ready: true })
    // No navigation here per requirements; caller decides what to do.
  }

  // While ready is false, auth state is still hydrating from storage; return null to avoid flicker.
  const isAuthenticated = ready ? Boolean(token && user) : null

  const value = {
    isAuthenticated,
    user,
    role: user?.role || null,
    token,
    ready,
    login,
    logout
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
