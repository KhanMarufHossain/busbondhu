import { BrowserRouter } from 'react-router'
import AppFooter from '../components/layout/AppFooter.jsx'
import AppHeader from '../components/layout/AppHeader.jsx'
import AppRouter from './router.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <AppHeader />
        <main className="app-main">
          <AppRouter />
        </main>
        <AppFooter />
      </div>
    </BrowserRouter>
  )
}
