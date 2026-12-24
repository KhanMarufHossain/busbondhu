import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ArrowDownUp, MapPin, Search } from 'lucide-react'
import { getPlaceById } from '../../services/placeSearchService.js'
import LocationAutocomplete from './LocationAutocomplete.jsx'
import DestinationMapPicker from '../map/DestinationMapPicker.jsx'
import { useLanguage } from '../../app/useLanguage.js'
import { DEMO_MODE } from '../../app/demoMode.js'

const EXAMPLE_SEARCHES = DEMO_MODE
  ? [
      { originId: 'mirpur-10', destinationId: 'farmgate', label: 'Mirpur 10 → Farmgate' },
      { originId: 'mirpur-10', destinationId: 'nsu', label: 'Mirpur 10 → NSU' },
      { originId: 'farmgate', destinationId: 'nsu', label: 'Farmgate → NSU' },
      { originId: 'mirpur-10', destinationId: 'motijheel', label: 'Mirpur 10 → Motijheel' },
    ]
  : [
      { originId: '1', destinationId: '4', label: 'Mirpur 10 → Farmgate' },
      { originId: '1', destinationId: '9', label: 'Mirpur 10 → Motijheel' },
      { originId: '3', destinationId: '4', label: 'Shewrapara → Farmgate' },
    ]

export default function JourneySearchForm({
  initialOrigin = null,
  initialDestination = null,
}) {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const [origin, setOrigin] = useState(initialOrigin)
  const [destination, setDestination] = useState(initialDestination)
  const [errors, setErrors] = useState({})
  const [mapPickerOpen, setMapPickerOpen] = useState(false)

  function validate(nextOrigin = origin, nextDestination = destination) {
    const nextErrors = {}
    if (!nextOrigin) nextErrors.origin = t('searchOrigin')
    if (!nextDestination) {
      nextErrors.destination = t('searchDestination')
    }
    if (nextOrigin && nextDestination?.id && nextOrigin.id === nextDestination.id) {
      nextErrors.destination = t('sameStops')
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

    const params = new URLSearchParams({ from: origin.id })
    if (destination.id) {
      params.set('to', destination.id)
    } else {
      params.set('toLat', String(destination.coordinates[0]))
      params.set('toLng', String(destination.coordinates[1]))
    }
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
          label={t('searchFrom')}
          selectedPlace={origin}
          onSelect={(place) => {
            setOrigin(place)
            setErrors((prev) => ({ ...prev, origin: undefined }))
          }}
          onClear={() => setOrigin(null)}
          error={errors.origin}
          placeholder={`${t('searchPlaceholder')} · Mirpur 10`}
        />

        <div className="search-form__swap-row">
          <button
            type="button"
            className="btn btn--secondary btn--icon"
            onClick={handleSwap}
            disabled={!origin?.id || !destination?.id}
            aria-label={t('swap')}
            title={t('swap')}
          >
            <ArrowDownUp size={18} aria-hidden="true" />
          </button>
        </div>

        <LocationAutocomplete
          id="destination-input"
          label={t('searchTo')}
          selectedPlace={destination}
          onSelect={(place) => {
            setDestination(place)
            setErrors((prev) => ({ ...prev, destination: undefined }))
          }}
          onClear={() => setDestination(null)}
          error={errors.destination}
          placeholder={`${t('searchPlaceholder')} · Motijheel`}
        />
        <button
          type="button"
          className="btn btn--secondary destination-picker__trigger"
          onClick={() => setMapPickerOpen(true)}
        >
          <MapPin size={16} aria-hidden="true" />
          {t('chooseMap')}
        </button>
      </div>

      <div className="search-form__actions">
        <button type="submit" className="btn btn--primary">
          <Search size={16} aria-hidden="true" />
          {t('findJourneys')}
        </button>
        <p className="field__hint">
          {t('searchDataDisclaimer')}
        </p>
      </div>

      <div>
        <p className="field__hint" style={{ marginBottom: '0.5rem' }}>
          {t('trySearch')}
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
      <DestinationMapPicker
        open={mapPickerOpen}
        onClose={() => setMapPickerOpen(false)}
        onSelect={(coordinates) => {
          setDestination({
            id: null,
            displayName: 'Pinned destination',
            nativeName: 'নির্বাচিত গন্তব্য',
            area: 'Map pin',
            coordinates,
            type: 'custom-location',
          })
          setErrors((previous) => ({ ...previous, destination: undefined }))
        }}
      />
    </form>
  )
}
