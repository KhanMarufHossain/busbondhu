import { useEffect, useState } from 'react'
import { AuthContext } from './authContextValue.js'
import {
  getCurrentUser,
  registerAccount,
  signIn,
  signOut,
} from '../services/authService.js'

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    let active = true
    getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser)
      })
      .catch((error) => {
        if (active) setAuthError(error.message)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function login(username, password) {
    setAuthError('')
    const nextUser = await signIn(username, password)
    setUser(nextUser)
    return nextUser
  }

  async function register(username, email, password, role) {
    setAuthError('')
    const nextUser = await registerAccount(username, email, password, role)
    setUser(nextUser)
    return nextUser
  }

  function logout() {
    signOut()
    setUser(null)
    setAuthError('')
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, authError, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}