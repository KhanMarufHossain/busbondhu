import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ArrowDownUp, Search } from 'lucide-react'
import { getPlaceById } from '../../services/placeSearchService.js'
import LocationAutocomplete from './LocationAutocomplete.jsx'

const EXAMPLE_SEARCHES = [
  { originId: 'mirpur-10', destinationId: 'nsu', label: 'Mirpur 10 → NSU' },
  {
    originId: 'farmgate',
    destinationId: 'nsu',
    label: 'Farmgate → NSU',
  },
  {
    originId: 'mohakhali',
    destinationId: 'jamuna-future-park',
    label: 'Mohakhali → JFP',
  },
]

export default function JourneySearchForm({
  initialOrigin = null,
  initialDestination = null,
}) {
  const navigate = useNavigate()
  const [origin, setOrigin] = useState(initialOrigin)
  const [destination, setDestination] = useState(initialDestination)
  const [errors, setErrors] = useState({})

  function validate(nextOrigin = origin, nextDestination = destination) {
    const nextErrors = {}
    if (!nextOrigin) nextErrors.origin = 'Select a starting place from suggestions.'
    if (!nextDestination) {
      nextErrors.destination = 'Select a destination from suggestions.'
    }
    if (
      nextOrigin &&
      nextDestination &&
      nextOrigin.id === nextDestination.id
    ) {
      nextErrors.destination = 'Origin and destination must be different.'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  function handleSwap() {
    setOrigin(destination)
    setDestination(origin)
    setErrors({})
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!validate()) return

    const params = new URLSearchParams({
      from: origin.id,
      to: destination.id,
    })
    navigate(`/results?${params.toString()}`)
  }

  function applyExample(example) {
    const nextOrigin = getPlaceById(example.originId)
    const nextDestination = getPlaceById(example.destinationId)
    setOrigin(nextOrigin)
    setDestination(nextDestination)
    setErrors({})
  }

  return (
    <form className="search-form" onSubmit={handleSubmit} noValidate>
      <div className="search-form__fields">
        <LocationAutocomplete
          id="origin-input"
          label="From"
          selectedPlace={origin}
          onSelect={(place) => {
            setOrigin(place)
            setErrors((prev) => ({ ...prev, origin: undefined }))
          }}
          onClear={() => setOrigin(null)}
          error={errors.origin}
          placeholder="e.g. Mirpur 10, mirpur dosh"
        />

        <div className="search-form__swap-row">
          <button
            type="button"
            className="btn btn--secondary btn--icon"
            onClick={handleSwap}
            aria-label="Swap origin and destination"
            title="Swap origin and destination"
          >
            <ArrowDownUp size={18} aria-hidden="true" />
          </button>
        </div>

        <LocationAutocomplete
          id="destination-input"
          label="To"
          selectedPlace={destination}
          onSelect={(place) => {
            setDestination(place)
            setErrors((prev) => ({ ...prev, destination: undefined }))
          }}
          onClear={() => setDestination(null)}
          error={errors.destination}
          placeholder="e.g. NSU, north south university"
        />
      </div>

      <div className="search-form__actions">
        <button type="submit" className="btn btn--primary">
          <Search size={16} aria-hidden="true" />
          Find journeys
        </button>
        <p className="field__hint">
          Prototype route and fare data may be illustrative.
        </p>
      </div>

      <div>
        <p className="field__hint" style={{ marginBottom: '0.5rem' }}>
          Try a demo search:
        </p>
        <div className="search-chips">
          {EXAMPLE_SEARCHES.map((example) => (
            <button
              key={example.label}
              type="button"
              className="search-chip"
              onClick={() => applyExample(example)}
            >
              {example.label}
            </button>
          ))}
        </div>
      </div>
    </form>
  )
}
