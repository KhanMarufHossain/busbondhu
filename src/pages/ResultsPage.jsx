import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import JourneyList from '../components/journeys/JourneyList.jsx'
import PageContainer from '../components/layout/PageContainer.jsx'
import { searchJourneys } from '../services/journeySearchService.js'
import { getPlaceById } from '../services/placeSearchService.js'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'direct', label: 'Direct' },
  { id: 'one-transfer', label: '1 transfer' },
]

export default function ResultsPage() {
  const [searchParams] = useSearchParams()
  const [filter, setFilter] = useState('all')

  const originId = searchParams.get('from')
  const destinationId = searchParams.get('to')
  const origin = getPlaceById(originId)
  const destination = getPlaceById(destinationId)

  const journeys = useMemo(
    () => searchJourneys({ originId, destinationId, filter }),
    [originId, destinationId, filter],
  )

  const editSearchHref = origin && destination
    ? `/?from=${origin.id}&to=${destination.id}`
    : '/'

  if (!origin || !destination) {
    return (
      <PageContainer narrow>
        <h1 className="page-title">Journey results</h1>
        <div className="empty-state">
          <p>
            Choose origin and destination from the search suggestions to see
            demo journeys.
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
            {journeys.length} demo journey{journeys.length === 1 ? '' : 's'}{' '}
            found · prioritised by fewer transfers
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
          <strong>Illustrative results.</strong> These sample journeys are for
          frontend demonstration and are not verified bus services.
        </p>
      </div>

      {journeys.length ? (
        <JourneyList journeys={journeys} />
      ) : (
        <div className="empty-state">
          <h2>No demo journeys for this pair</h2>
          <p>
            Try Mirpur 10 → NSU, Farmgate → NSU, or Mohakhali → Jamuna Future
            Park — or switch the filter to All.
          </p>
          <Link className="btn btn--primary" to={editSearchHref}>
            Edit search
          </Link>
        </div>
      )}
    </PageContainer>
  )
}
