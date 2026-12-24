import { useEffect, useState } from 'react'
import { NavLink } from 'react-router'
import { LogOut } from 'lucide-react'
import { useAuth } from '../../app/useAuth.js'
import { useLanguage } from '../../app/useLanguage.js'
import { DEMO_MODE } from '../../app/demoMode.js'

export default function AppHeader() {
  const { user, logout } = useAuth()
  const { locale, setLocale, t } = useLanguage()
  const [installPrompt, setInstallPrompt] = useState(null)

  useEffect(() => {
    function onBeforeInstallPrompt(event) {
      event.preventDefault()
      setInstallPrompt(event)
    }
    function onInstalled() {
      setInstallPrompt(null)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  async function installApp() {
    if (!installPrompt) return
    await installPrompt.prompt()
    setInstallPrompt(null)
  }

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
          <NavLink to="/about">{t('about')}</NavLink>
          {DEMO_MODE ? <span className="app-header__user">Presentation demo</span> : null}
          <button
            type="button"
            className="app-header__logout"
            onClick={() => setLocale(locale === 'bn' ? 'en' : 'bn')}
            aria-label={locale === 'bn' ? 'Switch language to English' : 'ভাষা বাংলায় পরিবর্তন করুন'}
          >
            {t('switchLanguage')}
          </button>
          {installPrompt ? (
            <button type="button" className="app-header__logout" onClick={installApp}>
              {t('install')}
            </button>
          ) : null}
          {user ? (
            <>
              {['contributor', 'admin'].includes(user.role) ? (
                <NavLink to="/community">{t('community')}</NavLink>
              ) : null}
              {user.role === 'admin' ? <a href="/admin-portal.html">{t('admin')}</a> : null}
              <span className="app-header__user">{user.name}</span>
              <button type="button" className="app-header__logout" onClick={logout}>
                <LogOut size={16} aria-hidden="true" />
                <span>{t('signOut')}</span>
              </button>
            </>
          ) : (
            <NavLink to="/login">{t('signIn')}</NavLink>
          )}
        </nav>
      </div>
    </header>
  )
}
