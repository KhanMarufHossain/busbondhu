import { getPlaceById } from '../../services/placeSearchService.js'
import {
  formatDistanceKm,
  formatFareRange,
  formatLastMileMode,
} from '../../utils/formatters.js'
import FareConfidenceBadge from './FareConfidenceBadge.jsx'

export default function JourneyLeg({ leg, isFinalArrival = false }) {
  const fromPlace = getPlaceById(leg.fromPlaceId)
  const toPlace = getPlaceById(leg.toPlaceId)

  if (leg.type === 'bus') {
    return (
      <li className="timeline__item">
        <div className="timeline__rail">
          <span className="timeline__dot" aria-hidden="true" />
        </div>
        <div className="timeline__body">
          <p className="timeline__title">
            Board {leg.routeName} at {fromPlace?.displayName ?? 'origin'}
          </p>
          <p className="timeline__meta">
            Ride to {toPlace?.displayName ?? 'next point'}
            {leg.distanceKm != null
              ? ` · ${formatDistanceKm(leg.distanceKm)}`
              : ''}
          </p>
          {leg.fare ? (
            <p className="timeline__meta">
              Fare {formatFareRange(leg.fare)}{' '}
              <FareConfidenceBadge confidence={leg.fare.confidence} />
            </p>
          ) : null}
          {leg.instruction ? (
            <p className="timeline__meta">{leg.instruction}</p>
          ) : null}
        </div>
      </li>
    )
  }

  if (leg.type === 'last-mile') {
    const mode = formatLastMileMode(leg.mode)
    return (
      <li className="timeline__item">
        <div className="timeline__rail">
          <span
            className="timeline__dot timeline__dot--last-mile"
            aria-hidden="true"
          />
        </div>
        <div className="timeline__body">
          <p className="timeline__title">
            Take a {mode?.toLowerCase()} from{' '}
            {fromPlace?.displayName ?? 'handoff'}
          </p>
          <p className="timeline__meta">
            Suggested last mile to {toPlace?.displayName ?? 'destination'}
            {leg.distanceKm != null
              ? ` · remaining ${formatDistanceKm(leg.distanceKm)}`
              : ''}
          </p>
          {leg.estimatedFare && leg.mode !== 'walking' ? (
            <p className="timeline__meta">
              Estimated fare {formatFareRange(leg.estimatedFare)}
            </p>
          ) : null}
          {leg.instruction ? (
            <p className="timeline__meta">{leg.instruction}</p>
          ) : null}
        </div>
      </li>
    )
  }

  if (isFinalArrival) {
    return null
  }

  return null
}
