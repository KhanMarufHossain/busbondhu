import { demoPlaces, demoPlacesById } from '../data/demoPlaces.js'
import { normalizeSearchText } from '../utils/formatters.js'

const SUGGESTION_LIMIT = 5

function scorePlace(place, query) {
  const name = normalizeSearchText(place.displayName)
  const aliases = (place.aliases ?? []).map(normalizeSearchText)

  if (name === query) return 300
  if (aliases.includes(query)) return 280
  if (name.startsWith(query)) return 200
  if (aliases.some((alias) => alias.startsWith(query))) return 180
  if (name.includes(query)) return 100
  if (aliases.some((alias) => alias.includes(query))) return 80
  return 0
}

/**
 * Local place search. Later replace with a backend place-search endpoint.
 */
export function searchPlaces(rawQuery) {
  const query = normalizeSearchText(rawQuery)
  if (!query) return []

  return demoPlaces
    .map((place) => ({ place, score: scorePlace(place, query) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      return a.place.displayName.localeCompare(b.place.displayName)
    })
    .slice(0, SUGGESTION_LIMIT)
    .map((entry) => entry.place)
}

export function getPlaceById(placeId) {
  return demoPlacesById[placeId] ?? null
}

export function getPlacesByIds(placeIds) {
  return placeIds.map((id) => getPlaceById(id)).filter(Boolean)
}

export function listDemoPlaces() {
  return demoPlaces
}
