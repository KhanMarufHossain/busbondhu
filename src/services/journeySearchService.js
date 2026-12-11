import {
  fetchRouteStops,
  searchRouteFares,
} from './busBondhuApi.js'
import { getPlaceById, loadPlaces } from './placeSearchService.js'
import { sortJourneysByTransfers } from '../utils/journeyHelpers.js'

const journeyCache = new Map()
const routeStopsCache = new Map()

function normalizeConfidence(label) {
  if (!label) return null
  return label.toLowerCase() === 'official' ? 'official' : 'reported'
}

async function getRouteStops(routeId) {
  if (!routeStopsCache.has(routeId)) {
    const request = fetchRouteStops(routeId)
      .then((stops) => {
        routeStopsCache.set(routeId, stops)
        return stops
      })
      .catch((error) => {
        routeStopsCache.delete(routeId)
        throw error
      })
    routeStopsCache.set(routeId, request)
  }
  return routeStopsCache.get(routeId)
}

function makeFare(result) {
  if (result.fare_bdt == null) return null
  return {
    min: result.fare_bdt,
    max: result.fare_bdt,
    currency: 'BDT',
    confidence: normalizeConfidence(result.confidence_label),
  }
}

async function normalizeResult(result, originId, destinationId) {
  const origin = getPlaceById(originId)
  const destination = getPlaceById(destinationId)
  const routeStops = await getRouteStops(result.route_id).catch(() => [])
  const selectedStops = routeStops
    .filter(
      (stop) =>
        stop.stop_sequence >= result.origin_sequence &&
        stop.stop_sequence <= result.dest_sequence,
    )
    .sort((a, b) => a.stop_sequence - b.stop_sequence)
  const geometry = selectedStops.map((stop) => [stop.latitude, stop.longitude])
  const fare = makeFare(result)
  const journeyId = `api-${result.route_id}-${originId}-${destinationId}`
  const journey = {
    id: journeyId,
    originId: String(originId),
    destinationId: String(destinationId),
    title: `${result.bus_name_en}: ${origin?.displayName ?? 'Origin'} to ${destination?.displayName ?? 'destination'}`,
    journeyType: 'direct',
    totalDistanceKm: result.distance_km,
    busDistanceKm: result.distance_km,
    remainingDistanceKm: 0,
    legs: [
      {
        id: `${journeyId}-bus`,
        type: 'bus',
        routeName: result.bus_name_en,
        fromPlaceId: String(originId),
        toPlaceId: String(destinationId),
        distanceKm: result.distance_km,
        geometry: geometry.length >= 2 ? geometry : [origin?.coordinates, destination?.coordinates].filter(Boolean),
        fare,
        instruction: `Board ${result.bus_name_en} at ${origin?.displayName ?? 'the origin'} and get off at ${destination?.displayName ?? 'the destination'}.`,
      },
    ],
    totalFare: fare,
    dataStatus: 'api',
    disclaimer: 'Live route and fare data supplied by the BusBondhu API.',
  }
  journeyCache.set(journeyId, journey)
  return journey
}

export async function searchJourneys({ originId, destinationId, filter = 'all' } = {}) {
  if (!originId || !destinationId || originId === destinationId) return []
  await loadPlaces()
  const results = await searchRouteFares(originId, destinationId)
  const journeys = await Promise.all(
    results.map((result) => normalizeResult(result, originId, destinationId)),
  )
  return sortJourneysByTransfers(journeys)
}

export async function getJourneyById(journeyId) {
  if (journeyCache.has(journeyId)) return journeyCache.get(journeyId)
  const match = /^api-(\d+)-(.+)-(.+)$/.exec(journeyId)
  if (!match) return null
  const [, routeId, originId, destinationId] = match
  await loadPlaces()
  const results = await searchRouteFares(originId, destinationId)
  const result = results.find((item) => String(item.route_id) === routeId)
  return result ? normalizeResult(result, originId, destinationId) : null
}
