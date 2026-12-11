import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import JourneyList from '../components/journeys/JourneyList.jsx'
import PageContainer from '../components/layout/PageContainer.jsx'
import { searchJourneys } from '../services/journeySearchService.js'
import { getPlaceById, loadPlaces } from '../services/placeSearchService.js'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'direct', label: 'Direct' },
]

export default function ResultsPage() {
  const [searchParams] = useSearchParams()
  const [filter, setFilter] = useState('all')
  const [journeys, setJourneys] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const originId = searchParams.get('from')
  const destinationId = searchParams.get('to')
  const [placesReady, setPlacesReady] = useState(false)
  useEffect(() => {
    loadPlaces()
      .then(() => setPlacesReady(true))
      .catch(() => setError('Stops could not be loaded from the BusBondhu API.'))
  }, [])

  const origin = placesReady ? getPlaceById(originId) : null
  const destination = placesReady ? getPlaceById(destinationId) : null

  useEffect(() => {
    if (!placesReady || !origin || !destination) return
    let active = true
    setLoading(true)
    setError('')
    searchJourneys({ originId, destinationId, filter })
      .then((nextJourneys) => {
        if (active) setJourneys(nextJourneys)
      })
      .catch(() => {
        if (active) setError('Journeys could not be loaded from the BusBondhu API.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [placesReady, origin, destination, originId, destinationId, filter])

  const editSearchHref = origin && destination
    ? `/?from=${origin.id}&to=${destination.id}`
    : '/'

  if (!placesReady && !error) {
    return <PageContainer narrow><div className="empty-state"><p>Loading stops...</p></div></PageContainer>
  }

  if (!origin || !destination) {
    return (
      <PageContainer narrow>
        <h1 className="page-title">Journey results</h1>
        <div className="empty-state">
          <p>
            Choose origin and destination from the search suggestions to see
            live journeys.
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
            {loading ? 'Loading live routes...' : `${journeys.length} live route${journeys.length === 1 ? '' : 's'} found`}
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
              {item.label}
            </button>
          ))}
        </div>

        <div className="row-actions">
          <Link className="btn btn--secondary" to={editSearchHref}>
            Edit search
          </Link>
        </div>
      </div>

      <div className="demo-banner" style={{ marginBottom: '1rem' }}>
        <p>
          <strong>Live API results.</strong> Fares are shown exactly as
          supplied by the backend; unavailable fares are left unlisted.
        </p>
      </div>

      {error ? <div className="empty-state"><p>{error}</p></div> : null}
      {loading ? (
        <div className="empty-state"><p>Loading live routes...</p></div>
      ) : journeys.length ? (
        <JourneyList journeys={journeys} />
      ) : (
        <div className="empty-state">
          <h2>No direct routes found</h2>
          <p>
            Try another pair of stops. The API currently returns direct route
            matches only.
          </p>
          <Link className="btn btn--primary" to={editSearchHref}>
            Edit search
          </Link>
        </div>
      )}
    </PageContainer>
  )
}
