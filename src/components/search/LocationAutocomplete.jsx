import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { loadPlaces, searchPlaces } from '../../services/placeSearchService.js'
import LocationSuggestion from './LocationSuggestion.jsx'

export default function LocationAutocomplete({
  id,
  label,
  selectedPlace,
  onSelect,
  onClear,
  error,
  placeholder = 'Search a place',
}) {
  const listboxId = useId()
  const inputRef = useRef(null)
  const [draft, setDraft] = useState(null)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [touched, setTouched] = useState(false)
  const [placesLoaded, setPlacesLoaded] = useState(false)

  useEffect(() => {
    let active = true
    loadPlaces().then(() => {
      if (active) setPlacesLoaded(true)
    }).catch(() => {
      if (active) setPlacesLoaded(false)
    })
    return () => {
      active = false
    }
  }, [])

  const query = draft ?? selectedPlace?.displayName ?? ''

  const suggestions = useMemo(() => {
    if (!open || !placesLoaded) return []
    if (selectedPlace && query === selectedPlace.displayName && draft == null) {
      return []
    }
    return searchPlaces(query)
  }, [open, query, selectedPlace, draft, placesLoaded])

  function commitPlace(place) {
    onSelect(place)
    setDraft(null)
    setOpen(false)
    setActiveIndex(-1)
  }

  function handleChange(event) {
    const next = event.target.value
    setDraft(next)
    setOpen(true)
    setActiveIndex(-1)
    if (selectedPlace) onClear()
  }

  function handleKeyDown(event) {
    if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      setOpen(true)
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (!suggestions.length) return
      setActiveIndex((index) => (index + 1) % suggestions.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!suggestions.length) return
      setActiveIndex((index) =>
        index <= 0 ? suggestions.length - 1 : index - 1,
      )
    } else if (event.key === 'Enter') {
      if (open && activeIndex >= 0 && suggestions[activeIndex]) {
        event.preventDefault()
        commitPlace(suggestions[activeIndex])
      }
    } else if (event.key === 'Escape') {
      setOpen(false)
      setActiveIndex(-1)
      setDraft(null)
    }
  }

  const showNoMatch =
    open &&
    touched &&
    query.trim().length > 0 &&
    !selectedPlace &&
    suggestions.length === 0

  const activeDescendant =
    activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined

  return (
    <div className="field autocomplete">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        className="input"
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={activeDescendant}
        aria-invalid={error ? 'true' : 'false'}
        autoComplete="off"
        placeholder={placeholder}
        value={query}
        onChange={handleChange}
        onFocus={() => {
          setTouched(true)
          setOpen(true)
        }}
        onBlur={() => {
          setTimeout(() => {
            setOpen(false)
            if (selectedPlace) setDraft(null)
          }, 120)
        }}
        onKeyDown={handleKeyDown}
      />
      {error ? <p className="field__error">{error}</p> : null}

      {open && suggestions.length > 0 ? (
        <ul className="autocomplete__list" id={listboxId} role="listbox">
          {suggestions.map((place, index) => (
            <LocationSuggestion
              key={place.id}
              id={`${listboxId}-option-${index}`}
              place={place}
              active={index === activeIndex}
              onSelect={commitPlace}
            />
          ))}
        </ul>
      ) : null}

      {showNoMatch ? (
        <div className="autocomplete__list" role="status">
          <p className="autocomplete__empty">No matching places</p>
        </div>
      ) : null}
    </div>
  )
}
