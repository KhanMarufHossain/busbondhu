import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { useAuth } from './useAuth.js'

const AboutPage = lazy(() => import('../pages/AboutPage.jsx'))
const AuthPage = lazy(() => import('../pages/AuthPage.jsx'))
const CommunityPage = lazy(() => import('../pages/CommunityPage.jsx'))
const HomePage = lazy(() => import('../pages/HomePage.jsx'))
const JourneyDetailsPage = lazy(() => import('../pages/JourneyDetailsPage.jsx'))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage.jsx'))
const ResultsPage = lazy(() => import('../pages/ResultsPage.jsx'))

function RequireRole({ roles, children }) {
  const { user, isLoading } = useAuth()
  const location = useLocation()
  if (isLoading) {
    return <div className="empty-state" role="status">Checking your session...</div>
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  if (!roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

export default function AppRouter() {
  return (
    <Suspense fallback={<div className="empty-state" role="status">Loading page…</div>}>
      <Routes>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/" element={<HomePage />} />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="/journey/:journeyId" element={<JourneyDetailsPage />} />
        <Route
          path="/community"
          element={<RequireRole roles={['contributor', 'admin']}><CommunityPage /></RequireRole>}
        />
        <Route path="/admin" element={<Navigate to="/admin-portal.html" replace />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
