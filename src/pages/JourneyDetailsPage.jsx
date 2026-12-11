import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router'
import { Flag, ArrowLeft } from 'lucide-react'
import FareConfidenceBadge from '../components/journeys/FareConfidenceBadge.jsx'
import JourneyTimeline from '../components/journeys/JourneyTimeline.jsx'
import LastMileNotice from '../components/journeys/LastMileNotice.jsx'
import ReportIssueModal from '../components/journeys/ReportIssueModal.jsx'
import PageContainer from '../components/layout/PageContainer.jsx'
import JourneyMap from '../components/map/JourneyMap.jsx'
import { getJourneyById } from '../services/journeySearchService.js'
import { getPlaceById } from '../services/placeSearchService.js'
import {
  formatDistanceKm,
  formatFareRange,
} from '../utils/formatters.js'
import {
  getPrimaryLastMile,
  getTransferCount,
} from '../utils/journeyHelpers.js'

export default function JourneyDetailsPage() {
  const { journeyId } = useParams()
  const navigate = useNavigate()
  const [reportOpen, setReportOpen] = useState(false)
  const [journey, setJourney] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getJourneyById(journeyId)
      .then((nextJourney) => {
        if (active) setJourney(nextJourney)
      })
      .catch(() => {
        if (active) setError('This journey could not be loaded from the BusBondhu API.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [journeyId])

  if (loading) {
    return <PageContainer narrow><div className="empty-state"><p>Loading journey...</p></div></PageContainer>
  }

  if (!journey) {
    return (
      <PageContainer narrow>
        <h1 className="page-title">Journey not found</h1>
        <div className="empty-state">
          <p>{error || 'This journey is no longer available from the API.'}</p>
          <Link className="btn btn--primary" to="/">
            Back to search
          </Link>
        </div>
      </PageContainer>
    )
  }

  const origin = getPlaceById(journey.originId)
  const destination = getPlaceById(journey.destinationId)
  const lastMile = getPrimaryLastMile(journey)
  const transfers = getTransferCount(journey)
  const resultsHref = `/results?from=${journey.originId}&to=${journey.destinationId}`

  return (
    <PageContainer>
      <div className="row-actions" style={{ marginBottom: '1rem' }}>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => navigate(resultsHref)}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to results
        </button>
      </div>

      <h1 className="page-title">{journey.title}</h1>
      <p className="page-lead">
        {origin?.displayName} to {destination?.displayName} ·{' '}
        {transfers === 0 ? 'Direct' : '1 bus transfer'}
      </p>

      <div className="detail-layout">
        <div className="detail-panel">
          <section className="detail-section">
            <h2>Distance overview</h2>
            <div className="stat-grid">
              <div className="stat">
                <span className="stat__label">Total</span>
                <span className="stat__value">
                  {formatDistanceKm(journey.totalDistanceKm) ?? '—'}
                </span>
              </div>
              <div className="stat">
                <span className="stat__label">Bus covers</span>
                <span className="stat__value">
                  {formatDistanceKm(journey.busDistanceKm) ?? '—'}
                </span>
              </div>
              <div className="stat">
                <span className="stat__label">Remaining</span>
                <span className="stat__value">
                  {formatDistanceKm(journey.remainingDistanceKm) ?? '0.0 km'}
                </span>
              </div>
            </div>
          </section>

          <LastMileNotice
            busDistanceKm={journey.busDistanceKm}
            remainingDistanceKm={journey.remainingDistanceKm}
            totalDistanceKm={journey.totalDistanceKm}
            lastMileLeg={lastMile}
          />

          <section className="detail-section">
            <h2>Fare</h2>
            <p className="stat__value">
              {formatFareRange(journey.totalFare) ?? 'Not supplied'}
            </p>
            <FareConfidenceBadge confidence={journey.totalFare?.confidence} />
            {journey.totalFare?.note ? (
              <p className="field__hint">{journey.totalFare.note}</p>
            ) : (
              <p className="field__hint">
                Sample fare range — not guaranteed and not verified.
              </p>
            )}
          </section>

          <section className="detail-section">
            <h2>Journey steps</h2>
            <JourneyTimeline journey={journey} />
          </section>

          <div className="demo-banner">
            <p>
              <strong>API data note.</strong>{' '}
              {journey.disclaimer ||
                'Route and fare information is supplied by the BusBondhu API.'}
            </p>
          </div>

          <div className="row-actions">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => setReportOpen(true)}
            >
              <Flag size={16} aria-hidden="true" />
              Report an issue
            </button>
            <Link className="btn btn--ghost" to={resultsHref}>
              Back to results
            </Link>
          </div>
        </div>

        <div className="detail-layout__map">
          <JourneyMap journey={journey} />
        </div>
      </div>

      <ReportIssueModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        journeyId={journey.id}
        journeyTitle={journey.title}
      />
    </PageContainer>
  )
}
