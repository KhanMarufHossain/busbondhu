import { Link } from 'react-router'
import {
  formatDistanceKm,
  formatFareRange,
  formatLastMileMode,
} from '../../utils/formatters.js'
import {
  buildJourneySequence,
  getPrimaryLastMile,
  getTransferCount,
} from '../../utils/journeyHelpers.js'
import FareConfidenceBadge from './FareConfidenceBadge.jsx'

export default function JourneyCard({ journey }) {
  const transfers = getTransferCount(journey)
  const lastMile = getPrimaryLastMile(journey)
  const sequence = buildJourneySequence(journey)
  const fareLabel = formatFareRange(journey.totalFare)

  return (
    <article className="journey-card">
      <div className="journey-card__top">
        <div className="stack-sm">
          <h2 className="journey-card__title">{journey.title}</h2>
          <p className="journey-card__sequence">{sequence}</p>
        </div>
        <span
          className={`badge ${transfers === 0 ? 'badge--direct' : 'badge--transfer'}`}
        >
          {transfers === 0 ? 'Direct' : '1 transfer'}
        </span>
      </div>

      <div className="journey-card__stats">
        <span>Transfers: {transfers}</span>
        {journey.busDistanceKm != null ? (
          <span>Bus: {formatDistanceKm(journey.busDistanceKm)}</span>
        ) : null}
        {lastMile ? (
          <span className="badge badge--last-mile">
            Last mile: {formatDistanceKm(lastMile.distanceKm)} ·{' '}
            {formatLastMileMode(lastMile.mode)}
          </span>
        ) : (
          <span>Bus reaches destination (demo)</span>
        )}
        {fareLabel ? <span>Fare: {fareLabel}</span> : null}
        <FareConfidenceBadge confidence={journey.totalFare?.confidence} />
      </div>

      <div className="row-actions">
        <Link
          className="btn btn--primary"
          to={`/journey/${journey.id}`}
        >
          View journey
        </Link>
      </div>
    </article>
  )
}
