import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { BusFront, Eye, EyeOff, MapPin, ShieldCheck } from 'lucide-react'
import { useAuth } from '../app/useAuth.js'
import { useLanguage } from '../app/useLanguage.js'
import { DEMO_MODE } from '../app/demoMode.js'

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { t } = useLanguage()
  const { user, isLoading, authError, login, register } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('passenger')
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
        await register(username.trim(), email.trim(), password, role)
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
            {DEMO_MODE ? (
              <p className="demo-banner" role="status">
                Presentation demo: accounts are saved only in this browser.
              </p>
            ) : null}
            <p className="auth-kicker">{t(isRegister ? 'join' : 'welcome')}</p>
            <h2>{t(isRegister ? 'createAccount' : 'signInContinue')}</h2>
            <p>{t(isRegister ? 'registerPrompt' : 'authPrompt')}</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <label className="auth-field" htmlFor="auth-username">
              <span className="auth-field__label">{t('username')}</span>
              <input
                id="auth-username"
                className="input auth-input"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder={t('yourUsername')}
                required
              />
            </label>

            {isRegister ? (
              <label className="auth-field" htmlFor="auth-email">
                <span className="auth-field__label">{t('email')}</span>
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

            {isRegister && !DEMO_MODE ? (
              <label className="auth-field" htmlFor="auth-role">
                <span className="auth-field__label">{t('accountType')}</span>
                <select
                  id="auth-role"
                  className="input auth-input"
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                >
                  <option value="passenger">{t('passenger')}</option>
                  <option value="contributor">{t('contributor')}</option>
                </select>
              </label>
            ) : null}

            <label className="auth-field" htmlFor="auth-password">
              <span className="auth-field__label">{t('password')}</span>
              <span className="auth-password-wrap">
                <input
                  id="auth-password"
                  className="input auth-input"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={isRegister ? t('passwordMinLength') : t('enterPassword')}
                  required
                />
                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={t(showPassword ? 'hidePassword' : 'showPassword')}
                  title={t(showPassword ? 'hidePassword' : 'showPassword')}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </label>

            {isRegister ? (
              <label className="auth-field" htmlFor="auth-confirm-password">
                <span className="auth-field__label">{t('confirmPassword')}</span>
                <input
                  id="auth-confirm-password"
                  className="input auth-input"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder={t('confirmPasswordHint')}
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
                  ? t('pleaseWait')
                  : isRegister
                    ? t('createAccountButton')
                    : t('signIn')}
              </span>
              <span aria-hidden="true">&#8594;</span>
            </button>
          </form>

          <p className="auth-switch">
            {t(isRegister ? 'existingAccount' : 'newAccount')}{' '}
            <Link to={isRegister ? '/login' : '/register'} state={location.state}>
              {isRegister ? t('signIn') : t('createAccountButton')}
            </Link>
          </p>

        </div>
      </div>
    </section>
  )
}