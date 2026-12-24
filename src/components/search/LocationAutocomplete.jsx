import { useEffect, useId, useRef, useState } from 'react'
import { loadPlaces, searchPlaces } from '../../services/placeSearchService.js'
import LocationSuggestion from './LocationSuggestion.jsx'
import { useLanguage } from '../../app/useLanguage.js'

export default function LocationAutocomplete({
  id,
  label,
  selectedPlace,
  onSelect,
  onClear,
  error,
  placeholder,
}) {
  const listboxId = useId()
  const { t } = useLanguage()
  const inputRef = useRef(null)
  const [draft, setDraft] = useState(null)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [touched, setTouched] = useState(false)
  const [placesLoaded, setPlacesLoaded] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const [suggestionError, setSuggestionError] = useState('')
  const [pendingPlace, setPendingPlace] = useState(null)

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
  const canSearch =
    open &&
    placesLoaded &&
    Boolean(query.trim()) &&
    !(selectedPlace && query === selectedPlace.displayName && draft == null)

  useEffect(() => {
    if (!canSearch) return undefined

    const controller = new AbortController()
    const timer = setTimeout(() => {
      setSuggestionError('')
      searchPlaces(query, { signal: controller.signal })
        .then((matches) => setSuggestions(matches))
        .catch((requestError) => {
          if (requestError.name !== 'AbortError') {
            setSuggestionError(requestError.message)
          }
        })
    }, 180)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [canSearch, query])

  function commitPlace(place) {
    if (place.needsConfirmation) {
      setPendingPlace(place)
      setOpen(false)
      return
    }
    onSelect(place)
    setPendingPlace(null)
    setDraft(null)
    setOpen(false)
    setActiveIndex(-1)
  }

  function handleChange(event) {
    const next = event.target.value
    setDraft(next)
    setPendingPlace(null)
    setOpen(true)
    setActiveIndex(-1)
    setSuggestionError('')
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
    canSearch &&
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
        placeholder={placeholder ?? t('searchPlaceholder')}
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
      {pendingPlace ? (
        <div className="success-box" role="group" aria-label={t('confirmStop')}>
          <p>
            {t('confirmStop')}: <strong>{pendingPlace.displayName}</strong>
            {pendingPlace.nativeName ? ` · ${pendingPlace.nativeName}` : ''}
          </p>
          <div className="row-actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                onSelect(pendingPlace)
                setPendingPlace(null)
                setDraft(null)
                setActiveIndex(-1)
              }}
            >
              {t('confirmStop')}
            </button>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => {
                setPendingPlace(null)
                setOpen(true)
                inputRef.current?.focus()
              }}
            >
              {t('chooseDifferentStop')}
            </button>
          </div>
        </div>
      ) : null}
      {canSearch && suggestionError ? (
        <p className="field__error" role="alert">{suggestionError}</p>
      ) : null}

      {canSearch && suggestions.length > 0 ? (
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
          <p className="autocomplete__empty">{t('noMatch')}</p>
        </div>
      ) : null}
    </div>
  )
}
