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
import { useLanguage } from '../../app/useLanguage.js'

function journeyHref(journey) {
  const params = new URLSearchParams({
    from: String(journey.originId),
    preference: journey.preference || 'balanced',
  })
  if (journey.destinationId && journey.destinationId !== 'destination') {
    params.set('to', String(journey.destinationId))
  } else if (journey.destination?.coordinates?.length === 2) {
    params.set('toLat', String(journey.destination.coordinates[0]))
    params.set('toLng', String(journey.destination.coordinates[1]))
  }
  return `/journey/${encodeURIComponent(journey.id)}?${params.toString()}`
}

export default function JourneyCard({ journey }) {
  const { t } = useLanguage()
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
          {transfers === 0
            ? t('direct')
            : `${transfers} ${t(transfers === 1 ? 'oneBusTransfer' : 'manyBusTransfers')}`}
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
          <span>Bus reaches destination</span>
        )}
        {fareLabel ? <span>Fare: {fareLabel}</span> : null}
        <FareConfidenceBadge confidence={journey.totalFare?.confidence} />
      </div>

      <div className="row-actions">
        <Link
          className="btn btn--primary"
          to={journeyHref(journey)}
        >
          View journey
        </Link>
      </div>
    </article>
  )
}
