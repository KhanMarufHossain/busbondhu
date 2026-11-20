import { Navigate, Route, Routes } from 'react-router'
import AboutPage from '../pages/AboutPage.jsx'
import HomePage from '../pages/HomePage.jsx'
import JourneyDetailsPage from '../pages/JourneyDetailsPage.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'
import ResultsPage from '../pages/ResultsPage.jsx'

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/results" element={<ResultsPage />} />
      <Route path="/journey/:journeyId" element={<JourneyDetailsPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
