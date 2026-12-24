import { BrowserRouter } from 'react-router'
import AppFooter from '../components/layout/AppFooter.jsx'
import AppHeader from '../components/layout/AppHeader.jsx'
import AuthProvider from './authContext.jsx'
import { LanguageProvider } from './languageContext.jsx'
import AppRouter from './router.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <div className="app-shell">
            <AppHeader />
            <main className="app-main">
              <AppRouter />
            </main>
            <AppFooter />
          </div>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  )
}
