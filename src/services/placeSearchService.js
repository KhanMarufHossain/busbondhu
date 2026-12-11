import { fetchStops } from './busBondhuApi.js'
import { normalizeSearchText } from '../utils/formatters.js'

const SUGGESTION_LIMIT = 5
let places = []
let placesById = {}
let loadPromise

function normalizeStop(stop) {
  return {
    id: String(stop.id),
    displayName: stop.name_en,
    nativeName: stop.name_bn,
    aliases: [stop.name_en, stop.name_bn, stop.area].filter(Boolean),
    area: stop.area,
    type: 'bus-stop',
    coordinates: [stop.latitude, stop.longitude],
    isVerified: stop.is_verified,
  }
}

export function loadPlaces() {
  if (!loadPromise) {
    loadPromise = fetchStops()
      .then((stops) => {
        places = stops.map(normalizeStop)
        placesById = Object.fromEntries(places.map((place) => [place.id, place]))
        return places
      })
      .catch((error) => {
        loadPromise = undefined
        throw error
      })
  }
  return loadPromise
}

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
 * Search the stop list loaded from the API. The API exposes no search endpoint,
 * so filtering stays local after the single /stops request.
 */
export function searchPlaces(rawQuery) {
  const query = normalizeSearchText(rawQuery)
  if (!query) return []

  return places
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
  return placesById[String(placeId)] ?? null
}

export function getPlacesByIds(placeIds) {
  return placeIds.map((id) => getPlaceById(id)).filter(Boolean)
}

export function listPlaces() {
  return places
}
