import { NavLink } from 'react-router'
import { LogOut } from 'lucide-react'
import { useAuth } from '../../app/useAuth.js'

export default function AppHeader() {
  const { user, logout } = useAuth()

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <NavLink to="/" className="app-header__brand" end>
          <span className="app-header__mark" aria-hidden="true">
            B
          </span>
          BusBondhu
        </NavLink>
        <nav className="app-header__nav" aria-label="Primary">
          <NavLink to="/about">About</NavLink>
          {user ? (
            <>
              <span className="app-header__user">{user.name}</span>
              <button type="button" className="app-header__logout" onClick={logout}>
                <LogOut size={16} aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </>
          ) : (
            <NavLink to="/login">Sign in</NavLink>
          )}
        </nav>
      </div>
    </header>
  )
}
