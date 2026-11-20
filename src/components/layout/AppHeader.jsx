import { NavLink } from 'react-router'

export default function AppHeader() {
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
        </nav>
      </div>
    </header>
  )
}
