export default function LocationSuggestion({
  place,
  active = false,
  onSelect,
  id,
}) {
  return (
    <li role="option" id={id} aria-selected={active}>
      <button
        type="button"
        className="autocomplete__option"
        aria-selected={active}
        onMouseDown={(event) => {
          event.preventDefault()
          onSelect(place)
        }}
      >
        <span className="autocomplete__option-name">{place.displayName}</span>
        <span className="autocomplete__option-meta">
          {[place.area, place.type].filter(Boolean).join(' · ')}
        </span>
      </button>
    </li>
  )
}
