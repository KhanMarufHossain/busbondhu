import { fetchStops, searchStopSuggestions } from './busBondhuApi.js'
import { DEMO_MODE } from '../app/demoMode.js'
import { demoPlaces } from '../data/demoPlaces.js'

const SUGGESTION_LIMIT = 5
let places = []
let placesById = {}
let loadPromise

function normalizeStop(stop) {
  return {
    id: String(stop.id),
    displayName: stop.name_en,
    nativeName: stop.name_bn,
    aliases: [
      stop.name_en,
      stop.name_bn,
      stop.area,
      ...(Array.isArray(stop.aliases) ? stop.aliases : []),
    ].filter(Boolean),
    area: stop.area,
    type: 'bus-stop',
    coordinates: [stop.latitude, stop.longitude],
    isVerified: stop.is_verified,
    matchScore: stop.match_score,
    needsConfirmation: stop.needs_confirmation,
  }
}

export function loadPlaces() {
  if (!loadPromise) {
    loadPromise = (DEMO_MODE
      ? Promise.resolve(demoPlaces)
      : fetchStops().then((stops) => stops.map(normalizeStop)))
      .then((stops) => {
        places = stops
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

export async function searchPlaces(rawQuery, options = {}) {
  if (!rawQuery.trim()) return []
  if (DEMO_MODE) {
    const query = rawQuery.trim().toLowerCase()
    return (await loadPlaces())
      .filter((place) =>
        [place.displayName, place.area, ...(place.aliases ?? [])]
          .some((value) => value?.toLowerCase().includes(query)),
      )
      .slice(0, SUGGESTION_LIMIT)
  }
  const results = await searchStopSuggestions(rawQuery, options)
  return results.slice(0, SUGGESTION_LIMIT).map(normalizeStop)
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
