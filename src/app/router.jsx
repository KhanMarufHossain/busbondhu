import { Navigate, Route, Routes, useLocation } from 'react-router'
import { useAuth } from './useAuth.js'
import AboutPage from '../pages/AboutPage.jsx'
import AuthPage from '../pages/AuthPage.jsx'
import HomePage from '../pages/HomePage.jsx'
import JourneyDetailsPage from '../pages/JourneyDetailsPage.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'
import ResultsPage from '../pages/ResultsPage.jsx'

function RequireAuth({ children }) {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <div className="empty-state" role="status">Checking your session...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route path="/" element={<RequireAuth><HomePage /></RequireAuth>} />
      <Route path="/results" element={<RequireAuth><ResultsPage /></RequireAuth>} />
      <Route path="/journey/:journeyId" element={<RequireAuth><JourneyDetailsPage /></RequireAuth>} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
