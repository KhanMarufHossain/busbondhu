import { useId, useState } from 'react'

export default function SearchSelect({
  label,
  options,
  value,
  onChange,
  placeholder,
  disabled = false,
}) {
  const listId = useId()
  const selected = options.find((option) => String(option.value) === String(value))
  const [query, setQuery] = useState('')

  return (
    <label className="field">
      <span className="field__label">{label}</span>
      <input
        className="input"
        type="search"
        list={listId}
        value={query || selected?.label || ''}
        placeholder={placeholder}
        autoComplete="off"
        disabled={disabled}
        required
        onChange={(event) => {
          const nextQuery = event.target.value
          const match = options.find(
            (option) => option.label.toLocaleLowerCase() === nextQuery.trim().toLocaleLowerCase(),
          )
          setQuery(match?.label ?? nextQuery)
          onChange(match ? String(match.value) : '')
        }}
      />
      <datalist id={listId}>
        {options.map((option) => (
          <option key={option.value} value={option.label} />
        ))}
      </datalist>
      <span className="field__hint">Type and select a matching suggestion.</span>
    </label>
  )
}
