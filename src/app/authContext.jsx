import { useState } from 'react'
import { AuthContext } from './authContextValue.js'
import {
  createAccount,
  getCurrentUser,
  signIn,
  signOut,
} from '../services/authService.js'

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(getCurrentUser)

  function login(name, password) {
    const nextUser = signIn(name, password)
    if (!nextUser) return false
    setUser(nextUser)
    return true
  }

  function register(name, password) {
    const result = createAccount(name, password)
    if (result.user) setUser(result.user)
    return result
  }

  function logout() {
    signOut()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}