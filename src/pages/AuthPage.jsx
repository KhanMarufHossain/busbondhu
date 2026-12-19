import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { BusFront, Eye, EyeOff, MapPin, ShieldCheck } from 'lucide-react'
import { useAuth } from '../app/useAuth.js'

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { user, isLoading, authError, login, register } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const returnTo = location.state?.from
    ? `${location.state.from.pathname}${location.state.from.search ?? ''}${location.state.from.hash ?? ''}`
    : '/'

  if (user) return <Navigate to={returnTo} replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!username.trim() || !password) {
      setError('Enter your username and password to continue.')
      return
    }

    if (isRegister) {
      if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError('Enter a valid email address.')
        return
      }
      if (password.length < 8) {
        setError('Choose a password with at least 8 characters.')
        return
      }
      if (password !== confirmPassword) {
        setError('Those passwords do not match yet.')
        return
      }

    }

    setIsSubmitting(true)
    try {
      if (isRegister) {
        await register(username.trim(), email.trim(), password)
      } else {
        await login(username.trim(), password)
      }
      navigate(returnTo, { replace: true })
    } catch (requestError) {
      setError(requestError.message || 'Authentication failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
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
          <div className="auth-heading">
            <p className="auth-kicker">{isRegister ? 'JOIN BUSBONDHU' : 'WELCOME BACK'}</p>
            <h2>{isRegister ? 'Create your account' : 'Sign in to continue'}</h2>
            <p>{isRegister ? 'Set up a profile to get started.' : 'Your next Dhaka journey is just ahead.'}</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <label className="auth-field" htmlFor="auth-username">
              <span className="auth-field__label">Username</span>
              <input
                id="auth-username"
                className="input auth-input"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Your username"
                required
              />
            </label>

            {isRegister ? (
              <label className="auth-field" htmlFor="auth-email">
                <span className="auth-field__label">Email</span>
                <input
                  id="auth-email"
                  className="input auth-input"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </label>
            ) : null}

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

            {error || authError ? (
              <p className="auth-error" role="alert">{error || authError}</p>
            ) : null}

            <button
              type="submit"
              className="btn btn--primary btn--full auth-submit"
              disabled={isLoading || isSubmitting}
            >
              <span>
                {isSubmitting
                  ? 'Please wait...'
                  : isRegister
                    ? 'Create account'
                    : 'Sign in'}
              </span>
              <span aria-hidden="true">&#8594;</span>
            </button>
          </form>

          <p className="auth-switch">
            {isRegister ? 'Already have an account?' : 'New to BusBondhu?'}{' '}
            <Link to={isRegister ? '/login' : '/register'} state={location.state}>
              {isRegister ? 'Sign in' : 'Create an account'}
            </Link>
          </p>

        </div>
      </div>
    </section>
  )
}