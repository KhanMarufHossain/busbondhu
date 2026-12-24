import { useState } from 'react'
import { ArrowUpRight, BusFront, LogOut, ShieldCheck } from 'lucide-react'
import { useAuth } from './useAuth.js'
import AdminPage from '../pages/AdminPage.jsx'

function AdminSignIn() {
  const { login, logout, authError } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const user = await login(username.trim(), password)
      if (user.role !== 'admin') {
        logout()
        setError('This account does not have administrator access.')
      }
    } catch (loginError) {
      setError(loginError.message || 'Sign-in failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="admin-login">
      <a className="admin-login__brand" href="/">
        <span className="admin-login__mark"><BusFront size={20} aria-hidden="true" /></span>
        <span>BusBondhu <small>Admin</small></span>
      </a>
      <section className="admin-login__card">
        <div className="admin-login__icon"><ShieldCheck size={24} aria-hidden="true" /></div>
        <p className="admin-eyebrow">ADMINISTRATOR ACCESS</p>
        <h1>Sign in to the control center</h1>
        <p className="admin-login__lead">
          This portal is restricted to authorised BusBondhu administrators.
        </p>
        <form className="admin-login__form" onSubmit={handleSubmit}>
          <label className="field">
            <span className="field__label">Username or email</span>
            <input
              className="input"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />
          </label>
          <label className="field">
            <span className="field__label">Password</span>
            <input
              className="input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          {authError || error ? (
            <p className="admin-login__error" role="alert">{error || authError}</p>
          ) : null}
          <button className="btn btn--primary btn--full" disabled={submitting}>
            {submitting ? 'Checking access…' : 'Sign in securely'}
          </button>
        </form>
        <a className="admin-login__back" href="/">Return to passenger website</a>
      </section>
    </main>
  )
}

function AccessDenied() {
  const { user, logout } = useAuth()
  return (
    <main className="admin-login">
      <section className="admin-login__card" role="alert">
        <div className="admin-login__icon admin-login__icon--danger">
          <ShieldCheck size={24} aria-hidden="true" />
        </div>
        <p className="admin-eyebrow">ACCESS RESTRICTED</p>
        <h1>Administrator access required</h1>
        <p className="admin-login__lead">
          {user.name} is signed in, but this account cannot access administration tools.
        </p>
        <div className="admin-login__actions">
          <button className="btn btn--secondary" onClick={logout}>Sign out</button>
          <a className="btn btn--primary" href="/">Go to BusBondhu</a>
        </div>
      </section>
    </main>
  )
}

function AdminDashboard() {
  const { user, logout } = useAuth()

  return (
    <div className="admin-portal">
      <aside className="admin-sidebar">
        <a className="admin-sidebar__brand" href="/admin-portal.html">
          <span className="admin-login__mark"><BusFront size={20} aria-hidden="true" /></span>
          <span>BusBondhu <small>Operations</small></span>
        </a>
        <p className="admin-sidebar__label">WORKSPACE</p>
        <nav className="admin-sidebar__nav" aria-label="Administration sections">
          <a href="#overview" className="admin-sidebar__link admin-sidebar__link--active">
            Overview
          </a>
          <a href="#issue-reports" className="admin-sidebar__link">Issue reports</a>
          <a href="#pending-proposals" className="admin-sidebar__link">Review proposals</a>
          <a href="#account-roles" className="admin-sidebar__link">Account roles</a>
          <a href="#edit-history" className="admin-sidebar__link">Audit history</a>
        </nav>
        <a className="admin-sidebar__public-link" href="/">
          Passenger website <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar__status" aria-hidden="true" />
            <span>Administrator workspace</span>
          </div>
          <div className="admin-topbar__account">
            <span>{user.name}</span>
            <button type="button" className="admin-topbar__logout" onClick={logout}>
              <LogOut size={16} aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </header>
        <main className="admin-content" id="overview">
          <div className="admin-content__intro">
            <p className="admin-eyebrow">BUSBONDHU CONTROL CENTER</p>
            <h1>Service overview</h1>
            <p>Review community data, resolve reports, and manage administrator actions.</p>
          </div>
          <AdminPage />
        </main>
      </div>
    </div>
  )
}

export default function AdminPortal() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return <main className="admin-login" role="status">Checking administrator access…</main>
  }
  if (!user) return <AdminSignIn />
  if (user.role !== 'admin') return <AccessDenied />
  return <AdminDashboard />
}
