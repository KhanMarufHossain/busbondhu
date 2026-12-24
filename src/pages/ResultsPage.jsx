import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import JourneyList from '../components/journeys/JourneyList.jsx'
import PageContainer from '../components/layout/PageContainer.jsx'
import { searchJourneys } from '../services/journeySearchService.js'
import { getPlaceById, loadPlaces } from '../services/placeSearchService.js'
import { getTransferCount } from '../utils/journeyHelpers.js'
import { useLanguage } from '../app/useLanguage.js'
import { DEMO_MODE } from '../app/demoMode.js'
import { DEMO_JOURNEY_NOTICE } from '../data/demoJourneys.js'

const FILTERS = [
  { id: 'all', label: 'all' },
  { id: 'direct', label: 'direct' },
  { id: 'transfers', label: 'withTransfers' },
]

export default function ResultsPage() {
  const { t, locale } = useLanguage()
  const [searchParams] = useSearchParams()
  const [filter, setFilter] = useState('all')
  const [preference, setPreference] = useState('balanced')
  const [journeys, setJourneys] = useState([])
  const [completedSearchKey, setCompletedSearchKey] = useState(null)
  const [error, setError] = useState('')

  const originId = searchParams.get('from')
  const destinationId = searchParams.get('to')
  const rawLatitude = searchParams.get('toLat')
  const rawLongitude = searchParams.get('toLng')
  const destinationLatitude = Number(rawLatitude)
  const destinationLongitude = Number(rawLongitude)
  const hasCoordinates =
    rawLatitude !== null &&
    rawLongitude !== null &&
    Number.isFinite(destinationLatitude) &&
    Number.isFinite(destinationLongitude) &&
    Math.abs(destinationLatitude) <= 90 &&
    Math.abs(destinationLongitude) <= 180
  const destinationCoordinates = useMemo(
    () => hasCoordinates ? [destinationLatitude, destinationLongitude] : undefined,
    [hasCoordinates, destinationLatitude, destinationLongitude],
  )
  const [placesReady, setPlacesReady] = useState(false)
  useEffect(() => {
    loadPlaces()
      .then(() => setPlacesReady(true))
      .catch(() => setError('Stops could not be loaded from the BusBondhu API.'))
  }, [])

  const origin = useMemo(
    () => placesReady ? getPlaceById(originId) : null,
    [placesReady, originId],
  )
  const destination = useMemo(
    () => {
      if (!placesReady) return null
      if (destinationId) return getPlaceById(destinationId)
      if (!hasCoordinates) return null
      return {
        id: 'destination',
        displayName: 'Pinned destination',
        nativeName: 'নির্বাচিত গন্তব্য',
        coordinates: destinationCoordinates,
      }
    },
    [placesReady, destinationId, hasCoordinates, destinationCoordinates],
  )
  const searchKey = JSON.stringify([
    originId,
    destinationId,
    destinationLatitude,
    destinationLongitude,
    preference,
  ])
  const loading = placesReady && completedSearchKey !== searchKey

  useEffect(() => {
    if (!placesReady || !origin || !destination) return
    let active = true
    searchJourneys({
      originId,
      destinationId: destinationId || null,
      destinationCoordinates,
      preference,
    })
      .then((nextJourneys) => {
        if (active) {
          setJourneys(nextJourneys)
          setError('')
        }
      })
      .catch(() => {
        if (active) {
          setJourneys([])
          setError('Journeys could not be loaded from the BusBondhu API.')
        }
      })
      .finally(() => {
        if (active) setCompletedSearchKey(searchKey)
      })
    return () => {
      active = false
    }
  }, [
    placesReady,
    origin,
    destination,
    originId,
    destinationId,
    destinationCoordinates,
    destinationLatitude,
    destinationLongitude,
    hasCoordinates,
    preference,
    searchKey,
  ])

  const visibleJourneys = journeys.filter((journey) => {
    if (filter === 'direct') return getTransferCount(journey) === 0
    if (filter === 'transfers') return getTransferCount(journey) > 0
    return true
  })
  const editSearchParams = new URLSearchParams()
  if (origin) editSearchParams.set('from', origin.id)
  if (destinationId) editSearchParams.set('to', destinationId)
  if (hasCoordinates) {
    editSearchParams.set('toLat', String(destinationLatitude))
    editSearchParams.set('toLng', String(destinationLongitude))
  }
  const editSearchHref = origin
    ? `/?${editSearchParams.toString()}`
    : '/'

  if (!placesReady && !error) {
    return <PageContainer narrow><div className="empty-state"><p>{t('loadingStops')}</p></div></PageContainer>
  }

  if (!placesReady && error) {
    return (
      <PageContainer narrow>
        <h1 className="page-title">{t('journeyResults')}</h1>
        <div className="empty-state" role="alert">
          <p>{error}</p>
          <Link className="btn btn--primary" to="/">{t('backToSearch')}</Link>
        </div>
      </PageContainer>
    )
  }

  if (!origin || !destination) {
    return (
      <PageContainer narrow>
        <h1 className="page-title">{t('journeyResults')}</h1>
        <div className="empty-state">
          <p>
            Choose origin and destination from the search suggestions to see
            journey options.
          </p>
          <Link className="btn btn--primary" to="/">
            Back to search
          </Link>
        </div>
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <div className="results-header">
        <div>
          <h1 className="page-title">
            {origin.displayName} → {destination.displayName}
          </h1>
          <p className="results-header__meta">
            {loading
              ? t('loadingJourneys')
              : `${visibleJourneys.length} ${t(
                  locale === 'bn' || visibleJourneys.length !== 1
                    ? 'journeyCount'
                    : 'journeyCountSingular',
                )}`}
          </p>
        </div>

        <div className="filter-row" role="group" aria-label="Journey filters">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="filter-chip"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {t(item.label)}
            </button>
          ))}
        </div>

        <div className="results-controls">
          <label className="field results-controls__sort">
            <span className="field__label">{t('rankBy')}</span>
            <select
              className="select"
              value={preference}
              onChange={(event) => setPreference(event.target.value)}
            >
              <option value="balanced">{t('balanced')}</option>
              <option value="fewest_transfers">{t('fewestTransfers')}</option>
              <option value="cheapest">{t('cheapest')}</option>
            </select>
          </label>
        </div>

        <div className="row-actions">
          <Link className="btn btn--secondary" to={editSearchHref}>
            {t('editSearch')}
          </Link>
        </div>
      </div>

      <div className="demo-banner" style={{ marginBottom: '1rem' }}>
        <p>
          <strong>{DEMO_MODE ? 'Presentation demo:' : 'BusBondhu API data.'}</strong>{' '}
          {DEMO_MODE
            ? DEMO_JOURNEY_NOTICE
            : 'Journey options include transfers, walking connections, and clearly labeled reported or estimated fares.'}
        </p>
      </div>

      {error && !loading ? <div className="empty-state"><p>{error}</p></div> : null}
      {loading ? (
        <div className="empty-state"><p>{t('loadingJourneys')}</p></div>
      ) : visibleJourneys.length ? (
        <JourneyList journeys={visibleJourneys} />
      ) : (
        <div className="empty-state">
          <h2>{t('noJourneys')}</h2>
          <p>
            {t('noJourneyHint')}
          </p>
          <Link className="btn btn--primary" to={editSearchHref}>
            {t('editSearch')}
          </Link>
        </div>
      )}
    </PageContainer>
  )
}
