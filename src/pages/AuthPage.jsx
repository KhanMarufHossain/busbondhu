import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { BusFront, Eye, EyeOff, LockKeyhole, MapPin, ShieldCheck } from 'lucide-react'
import { useAuth } from '../app/useAuth.js'

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { user, login, register } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const returnTo = location.state?.from
    ? `${location.state.from.pathname}${location.state.from.search ?? ''}${location.state.from.hash ?? ''}`
    : '/'

  if (user) return <Navigate to={returnTo} replace />

  function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!name.trim() || !password) {
      setError('Enter your name and password to continue.')
      return
    }

    if (isRegister) {
      if (password.length < 8) {
        setError('Choose a password with at least 8 characters.')
        return
      }
      if (password !== confirmPassword) {
        setError('Those passwords do not match yet.')
        return
      }

      const result = register(name, password)
      if (result.error === 'name-taken') {
        setError('An account with that name already exists. Try signing in instead.')
        return
      }
      if (result.error) {
        setError('Check your details and try again.')
        return
      }
    } else if (!login(name, password)) {
      setError('That name and password do not match an account.')
      return
    }

    navigate(returnTo, { replace: true })
  }

  return (
    <section className="auth-shell">
      <div className="auth-frame">
        <aside className="auth-story" aria-label="BusBondhu journey preview">
          <div className="auth-story__brand">
            <span className="auth-story__brand-mark"><BusFront size={19} aria-hidden="true" /></span>
            <span>BusBondhu</span>
          </div>
          <div className="auth-story__copy">
            <p className="auth-kicker">YOUR DHAKA, IN REACH</p>
            <h1>Find your way, one stop at a time.</h1>
            <p className="auth-story__lead">
              Get a clearer picture of the journey ahead, from your first bus to the last mile.
            </p>
          </div>
          <div className="auth-route" aria-hidden="true">
            <div className="auth-route__stop">
              <span className="auth-route__dot"><MapPin size={14} /></span>
              <span><small>START</small><strong>Mirpur 10</strong></span>
            </div>
            <div className="auth-route__connector"><span>BUS ROUTE</span></div>
            <div className="auth-route__stop">
              <span className="auth-route__dot auth-route__dot--transfer"><BusFront size={14} /></span>
              <span><small>TRANSFER</small><strong>Mohakhali</strong></span>
            </div>
            <div className="auth-route__connector auth-route__connector--short" />
            <div className="auth-route__stop">
              <span className="auth-route__dot auth-route__dot--destination"><MapPin size={14} /></span>
              <span><small>ARRIVE</small><strong>Your destination</strong></span>
            </div>
          </div>
          <div className="auth-story__foot">
            <ShieldCheck size={16} aria-hidden="true" />
            <span>A little more confidence for the road ahead.</span>
          </div>
        </aside>

        <div className="auth-panel">
          {/* <div className="auth-panel__topline">
            <span className="auth-panel__mobile-brand"><BusFront size={18} aria-hidden="true" /> BusBondhu</span>
            <span className="auth-status"><span /> DEMO ACCOUNT</span>
          </div> */}
          <div className="auth-heading">
            <p className="auth-kicker">{isRegister ? 'JOIN BUSBONDHU' : 'WELCOME BACK'}</p>
            <h2>{isRegister ? 'Create your account' : 'Sign in to continue'}</h2>
            <p>{isRegister ? 'Set up a profile to get started.' : 'Your next Dhaka journey is just ahead.'}</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <label className="auth-field" htmlFor="auth-name">
              <span className="auth-field__label">Full name</span>
              <input
                id="auth-name"
                className="input auth-input"
                type="text"
                autoComplete="name"
                autoCapitalize="words"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
                required
              />
            </label>

            <label className="auth-field" htmlFor="auth-password">
              <span className="auth-field__label">Password</span>
              <span className="auth-password-wrap">
                <input
                  id="auth-password"
                  className="input auth-input"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={isRegister ? 'At least 8 characters' : 'Enter your password'}
                  required
                />
                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </label>

            {isRegister ? (
              <label className="auth-field" htmlFor="auth-confirm-password">
                <span className="auth-field__label">Confirm password</span>
                <input
                  id="auth-confirm-password"
                  className="input auth-input"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Enter your password again"
                  required
                />
              </label>
            ) : null}

            {error ? <p className="auth-error" role="alert">{error}</p> : null}

            <button type="submit" className="btn btn--primary btn--full auth-submit">
              <span>{isRegister ? 'Create account' : 'Sign in'}</span>
              <span aria-hidden="true">&#8594;</span>
            </button>
          </form>

          <p className="auth-switch">
            {isRegister ? 'Already have an account?' : 'New to BusBondhu?'}{' '}
            <Link to={isRegister ? '/login' : '/register'} state={location.state}>
              {isRegister ? 'Sign in' : 'Create an account'}
            </Link>
          </p>

          {/* <div className="auth-note">
            <LockKeyhole size={15} aria-hidden="true" />
            <p>Prototype access only. Accounts are stored in this browser and are not secure for real-world use.</p>
          </div> */}
        </div>
      </div>
    </section>
  )
}