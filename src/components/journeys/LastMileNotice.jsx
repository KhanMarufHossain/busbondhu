import {
  formatDistanceKm,
  formatFareRange,
  formatLastMileMode,
} from '../../utils/formatters.js'

export default function LastMileNotice({
  busDistanceKm,
  remainingDistanceKm,
  totalDistanceKm,
  lastMileLeg,
  demoMode = false,
}) {
  if (!lastMileLeg || !remainingDistanceKm) {
    return (
      <div className="demo-banner" role="note">
        <p>
          <strong>Bus reaches destination.</strong>{' '}
          {demoMode
            ? 'This sample journey shows the bus covering the full route.'
            : 'The API reports the bus covering the full route to the destination.'}
        </p>
      </div>
    )
  }

  const mode = formatLastMileMode(lastMileLeg.mode)
  const lastMileFare = formatFareRange(lastMileLeg.estimatedFare)

  return (
    <aside className="last-mile-notice" aria-label="Last-mile suggestion">
      <strong>Suggested last mile: {mode}</strong>
      {busDistanceKm != null && totalDistanceKm != null ? (
        <p>
          Bus covers approximately {formatDistanceKm(busDistanceKm)} of this{' '}
          {formatDistanceKm(totalDistanceKm)} journey.
        </p>
      ) : null}
      <p>Remaining {formatDistanceKm(remainingDistanceKm)}: take a {mode?.toLowerCase()} to your destination.</p>
      {lastMileFare && lastMileLeg.mode !== 'walking' ? (
        <p>Estimated last-mile fare: {lastMileFare}</p>
      ) : null}
      {lastMileLeg.mode === 'walking' ? (
        <p>Estimated last-mile fare: none (walking).</p>
      ) : null}
      <p style={{ fontSize: '0.8rem' }}>
        {demoMode
          ? 'Illustrative presentation data; not verified.'
          : 'Route and fare information is supplied by the BusBondhu API.'}
      </p>
    </aside>
  )
}
