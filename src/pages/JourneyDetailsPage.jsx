import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate, useSearchParams } from 'react-router'
import { Flag, ArrowLeft } from 'lucide-react'
import FareConfidenceBadge from '../components/journeys/FareConfidenceBadge.jsx'
import JourneyTimeline from '../components/journeys/JourneyTimeline.jsx'
import LastMileNotice from '../components/journeys/LastMileNotice.jsx'
import ReportIssueModal from '../components/journeys/ReportIssueModal.jsx'
import PageContainer from '../components/layout/PageContainer.jsx'
import JourneyMap from '../components/map/JourneyMap.jsx'
import { getJourneyById, searchJourneys } from '../services/journeySearchService.js'
import { getPlaceById, loadPlaces } from '../services/placeSearchService.js'
import {
  formatDistanceKm,
  formatFareRange,
} from '../utils/formatters.js'
import {
  getPrimaryLastMile,
  getTransferCount,
} from '../utils/journeyHelpers.js'
import { useLanguage } from '../app/useLanguage.js'
import { DEMO_MODE } from '../app/demoMode.js'

export default function JourneyDetailsPage() {
  const { t } = useLanguage()
  const { journeyId } = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const originParam = searchParams.get('from')
  const destinationParam = searchParams.get('to')
  const latitudeParam = searchParams.get('toLat')
  const longitudeParam = searchParams.get('toLng')
  const preferenceParam = searchParams.get('preference')
  const [reportOpen, setReportOpen] = useState(false)
  const [journey, setJourney] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const latitude = Number(latitudeParam)
    const longitude = Number(longitudeParam)
    const hasCoordinates =
      latitudeParam !== null &&
      longitudeParam !== null &&
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      Math.abs(latitude) <= 90 &&
      Math.abs(longitude) <= 180
    const preference = ['fewest_transfers', 'cheapest', 'balanced'].includes(
      preferenceParam,
    )
      ? preferenceParam
      : 'balanced'

    const journeyRequest = loadPlaces().then(async () => {
      const cachedJourney = await getJourneyById(journeyId)
      if (cachedJourney || !originParam || (!destinationParam && !hasCoordinates)) {
        return cachedJourney
      }
      const journeys = await searchJourneys({
        originId: originParam,
        destinationId: destinationParam,
        destinationCoordinates: hasCoordinates ? [latitude, longitude] : undefined,
        preference,
      })
      return journeys.find((candidate) => candidate.id === journeyId) ?? null
    })
    journeyRequest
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
  }, [
    journeyId,
    originParam,
    destinationParam,
    latitudeParam,
    longitudeParam,
    preferenceParam,
  ])

  if (loading) {
    return <PageContainer narrow><div className="empty-state"><p>Loading journey...</p></div></PageContainer>
  }

  if (!journey) {
    return (
      <PageContainer narrow>
        <h1 className="page-title">Journey not found</h1>
        <div className="empty-state">
          <p>{error || 'This journey is no longer available from the API.'}</p>
          <Link className="btn btn--primary" to="/">{t('backToSearch')}</Link>
        </div>
      </PageContainer>
    )
  }

  const origin = getPlaceById(journey.originId)
  const destination = journey.destination ?? getPlaceById(journey.destinationId)
  const lastMile = getPrimaryLastMile(journey)
  const transfers = getTransferCount(journey)
  const fareOptions = journey.legs
    .filter((leg) => leg.type === 'bus')
    .map((leg) => ({
      fareRecordId: leg.fare?.fare_record_id,
      routeId: leg.route_id,
      label: `${leg.routeName} · ${getPlaceById(leg.fromPlaceId)?.displayName ?? leg.fromPlaceId} → ${getPlaceById(leg.toPlaceId)?.displayName ?? leg.toPlaceId}`,
    }))
    .filter((option) => option.fareRecordId != null)
  const resultsParams = new URLSearchParams({ from: journey.originId })
  if (journey.destinationId !== 'destination') {
    resultsParams.set('to', journey.destinationId)
  } else if (destination?.coordinates) {
    resultsParams.set('toLat', String(destination.coordinates[0]))
    resultsParams.set('toLng', String(destination.coordinates[1]))
  }
  const resultsHref = `/results?${resultsParams.toString()}`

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
        {transfers === 0
          ? 'Direct'
          : `${transfers} ${t(transfers === 1 ? 'oneBusTransfer' : 'manyBusTransfers')}`}
      </p>

      <div className="detail-layout">
        <div className="detail-panel">
          <section className="detail-section">
            <h2>{t('distanceOverview')}</h2>
            <div className="stat-grid">
              <div className="stat">
                <span className="stat__label">{t('total')}</span>
                <span className="stat__value">
                  {formatDistanceKm(journey.totalDistanceKm) ?? '—'}
                </span>
              </div>
              <div className="stat">
                <span className="stat__label">{t('busCovers')}</span>
                <span className="stat__value">
                  {formatDistanceKm(journey.busDistanceKm) ?? '—'}
                </span>
              </div>
              <div className="stat">
                <span className="stat__label">{t('remaining')}</span>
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
            demoMode={DEMO_MODE}
          />

          <section className="detail-section">
            <h2>{t('fare')}</h2>
            <p className="stat__value">
              {formatFareRange(journey.totalFare) ?? 'Not supplied'}
            </p>
            <FareConfidenceBadge confidence={journey.totalFare?.confidence} />
            {journey.legs.some((leg) => leg.fare?.report_count > 0) ? (
              <p className="field__hint">
                {t('fareReportCount')}:{' '}
                {Math.max(...journey.legs.map((leg) => leg.fare?.report_count ?? 0))}
              </p>
            ) : null}
            {journey.legs.find((leg) => leg.fare?.last_confirmed_at)?.fare
              ?.last_confirmed_at ? (
                <p className="field__hint">
                  {t('lastConfirmed')}:{' '}
                  {new Date(
                    journey.legs.find((leg) => leg.fare?.last_confirmed_at)
                      .fare.last_confirmed_at,
                  ).toLocaleDateString()}
                </p>
              ) : null}
            {journey.totalFare?.note ? (
              <p className="field__hint">{journey.totalFare.note}</p>
            ) : (
              <p className="field__hint">
                Sample fare range — not guaranteed and not verified.
              </p>
            )}
          </section>

          <section className="detail-section">
            <h2>{t('journeySteps')}</h2>
            <JourneyTimeline journey={journey} />
          </section>

          <div className="demo-banner">
            <p>
              <strong>{t('journeyDataNote')}</strong>{' '}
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
              {t('reportIssue')}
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
        fareOptions={fareOptions}
        fareRecordId={fareOptions[0]?.fareRecordId}
        routeId={fareOptions[0]?.routeId ?? journey.legs.find((leg) => leg.type === 'bus')?.route_id}
      />
    </PageContainer>
  )
}
