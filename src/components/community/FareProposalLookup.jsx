import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import SearchSelect from './SearchSelect.jsx'
import {
  fetchStops,
  searchRouteFares,
  submitProposal,
} from '../../services/busBondhuApi.js'

function formatTaka(value) {
  return `৳${Number(value).toLocaleString('en-BD', { maximumFractionDigits: 2 })}`
}

function FareOption({ route, onSubmitted }) {
  const [proposedFare, setProposedFare] = useState('')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setNotice('')

    const fare = Number(proposedFare)
    if (!Number.isFinite(fare) || fare < 10) {
      setError('Enter a proposed fare of at least ৳10.')
      return
    }
    if (fare === Number(route.fare_bdt)) {
      setError('The proposed fare must be different from the current fare.')
      return
    }
    if (!reason.trim()) {
      setError('Explain how you verified this fare before submitting.')
      return
    }

    setSubmitting(true)
    try {
      await submitProposal({
        target_table: 'fare_records',
        target_record_id: route.fare_record_id,
        proposed_payload: { fare_bdt: fare, source_type: 'Reported' },
        reason: reason.trim(),
      })
      setNotice('Fare proposal sent for administrator review.')
      setProposedFare('')
      setReason('')
      try {
        await onSubmitted()
      } catch (refreshError) {
        setError(`Proposal sent, but the proposal list could not refresh: ${refreshError.message}`)
      }
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <article className="detail-section">
      <div>
        <h3>{route.bus_name_en}</h3>
        {route.bus_name_bn ? <p>{route.bus_name_bn}</p> : null}
      </div>
      <p>
        Dataset distance: {route.distance_km == null ? 'Not available' : `${route.distance_km} km`}
      </p>
      <p>
        Current fare: {formatTaka(route.fare_bdt)} ·{' '}
        {route.confidence_label || 'estimated'}
        {route.report_count > 0 ? ` · ${route.report_count} community report(s)` : ''}
      </p>
      {route.fare_record_id == null ? (
        <p className="field__hint">
          This is an estimate; there is no saved fare record to propose an update for.
          Use the journey page to report what you actually paid, or ask an administrator
          about adding a fare record.
        </p>
      ) : (
        <>
          <p className="field__hint">
            If approved, the amount will be labeled as community-reported until it is verified.
          </p>
          <form className="stack-md" onSubmit={handleSubmit}>
            <label className="field">
              <span className="field__label">Proposed fare (BDT)</span>
              <input
                className="input"
                type="number"
                min="10"
                step="0.01"
                value={proposedFare}
                onChange={(event) => setProposedFare(event.target.value)}
                required
              />
            </label>
            <label className="field">
              <span className="field__label">How did you verify this? (required)</span>
              <textarea
                className="textarea"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                maxLength={1000}
                required
              />
            </label>
            {error ? <p className="field__error" role="alert">{error}</p> : null}
            {notice ? <p className="success-box" role="status">{notice}</p> : null}
            <button className="btn btn--primary" disabled={submitting}>
              {submitting ? 'Submitting…' : 'Propose fare change'}
            </button>
          </form>
        </>
      )}
    </article>
  )
}

export default function FareProposalLookup({ onSubmitted }) {
  const [stops, setStops] = useState([])
  const [originId, setOriginId] = useState('')
  const [destinationId, setDestinationId] = useState('')
  const [routes, setRoutes] = useState([])
  const [loadingStops, setLoadingStops] = useState(true)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchStops()
      .then(setStops)
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoadingStops(false))
  }, [])

  async function handleSearch(event) {
    event.preventDefault()
    setError('')
    setRoutes([])
    if (!originId || !destinationId || originId === destinationId) {
      setError('Choose two different stops.')
      return
    }

    setSearching(true)
    try {
      setRoutes(await searchRouteFares(originId, destinationId))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSearching(false)
    }
  }

  const journeyHref = originId && destinationId
    ? `/results?from=${encodeURIComponent(originId)}&to=${encodeURIComponent(destinationId)}`
    : '/'
  const origin = stops.find((stop) => String(stop.id) === originId)
  const destination = stops.find((stop) => String(stop.id) === destinationId)

  return (
    <section className="detail-section stack-md">
      <div>
        <h2>Look up a bus fare to propose</h2>
        <p className="field__hint">
          Choose the start and end stops for one bus segment. BusBondhu will show
          matching direct buses, their dataset distance, current fare, and fare
          saved fare when one exists. Distance follows the route data and may not
          match the exact distance traveled on the road.
        </p>
      </div>
      <form className="stack-md" onSubmit={handleSearch}>
        <SearchSelect
          label="From stop"
          placeholder="Search starting stop"
          options={stops.map((stop) => ({
            value: stop.id,
            label: `${stop.name_en} — ${stop.name_bn} · ${stop.area ?? ''} ${stop.aliases?.join(' ') ?? ''}`,
          }))}
          value={originId}
          disabled={loadingStops}
          onChange={(value) => {
            setOriginId(value)
            setRoutes([])
          }}
        />
        <SearchSelect
          label="To stop"
          placeholder="Search destination stop"
          options={stops.map((stop) => ({
            value: stop.id,
            label: `${stop.name_en} — ${stop.name_bn} · ${stop.area ?? ''} ${stop.aliases?.join(' ') ?? ''}`,
          }))}
          value={destinationId}
          disabled={loadingStops}
          onChange={(value) => {
            setDestinationId(value)
            setRoutes([])
          }}
        />
        {error ? <p className="field__error" role="alert">{error}</p> : null}
        <button
          className="btn btn--secondary"
          disabled={loadingStops || searching || !originId || !destinationId}
        >
          {searching ? 'Looking up buses…' : 'Find buses and fare records'}
        </button>
      </form>
      {routes.length > 0 ? (
        <div className="stack-md" aria-live="polite">
          <p>
            Direct bus options: <strong>{origin?.name_en}</strong> to{' '}
            <strong>{destination?.name_en}</strong>
          </p>
          {routes.map((route) => (
            <FareOption
              key={`${route.route_id}-${route.fare_record_id ?? 'estimate'}`}
              route={route}
              onSubmitted={onSubmitted}
            />
          ))}
        </div>
      ) : null}
      {!searching && originId && destinationId && !routes.length && !error ? (
        <p className="field__hint">
          No direct bus route was found for these stops.{' '}
          <Link to={journeyHref}>See full journey options</Link> for possible transfers.
        </p>
      ) : null}
      {routes.length > 0 ? (
        <p className="field__hint">
          <Link to={journeyHref}>Open full journey options</Link> to view the route and
          report an observed fare. For a journey with transfers, handle each bus
          segment separately.
        </p>
      ) : null}
    </section>
  )
}
