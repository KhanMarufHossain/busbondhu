import { fetchJourneys } from './busBondhuApi.js'
import { DEMO_MODE } from '../app/demoMode.js'
import { demoJourneys, demoJourneysById } from '../data/demoJourneys.js'
import { getPlaceById, loadPlaces } from './placeSearchService.js'

const journeyCache = new Map()
const SESSION_CACHE_KEY = 'busbondhu.journeys'
const CONFIDENCE_LEVELS = new Set([
  'official',
  'verified',
  'reported',
  'estimated',
])

function normalizeConfidence(value) {
  const confidence = String(value ?? '').toLowerCase()
  return CONFIDENCE_LEVELS.has(confidence) ? confidence : 'estimated'
}

function normalizeFare(fare) {
  if (!fare) return null
  return {
    ...fare,
    confidence: normalizeConfidence(fare.confidence),
    currency: fare.currency || 'BDT',
  }
}

function makeJourneyId(result, originId, destinationId, destinationCoordinates) {
  const destinationKey = destinationId ?? destinationCoordinates.join(',')
  const path = result.legs
    .map(
      (leg) =>
        `${leg.route_id ?? leg.mode}-${leg.fromPlaceId}-${leg.toPlaceId}`,
    )
    .join('_')
  return `api-${originId}-${destinationKey}-${path}`
}

function normalizeJourney(result, originId, destinationId, destinationCoordinates) {
  const origin = getPlaceById(originId)
  const apiDestination = result.destination
  const destination = apiDestination
    ? {
        id: 'destination',
        displayName: apiDestination.name_en,
        nativeName: apiDestination.name_bn,
        coordinates: [
          Number(apiDestination.latitude),
          Number(apiDestination.longitude),
        ],
      }
    : getPlaceById(destinationId)
  const journeyId = makeJourneyId(
    result,
    originId,
    destinationId,
    destinationCoordinates ?? [],
  )
  const legs = result.legs.map((leg, index) => ({
    ...leg,
    id: `${journeyId}-leg-${index + 1}`,
    fromPlaceId: String(leg.fromPlaceId),
    toPlaceId: String(leg.toPlaceId),
    fare: normalizeFare(leg.fare),
    estimatedFare: normalizeFare(leg.estimatedFare),
  }))
  return {
    ...result,
    id: journeyId,
    originId: String(originId),
    destinationId: destinationId == null ? 'destination' : String(destinationId),
    destination,
    title: `${legs.filter((leg) => leg.type === 'bus').map((leg) => leg.routeName).join(' → ')}: ${origin?.displayName ?? 'Origin'} to ${destination?.displayName ?? 'destination'}`,
    legs,
    totalFare: normalizeFare(result.totalFare),
    dataStatus: 'api',
  }
}

export async function searchJourneys({
  originId,
  destinationId,
  destinationCoordinates,
  preference = 'balanced',
} = {}) {
  if (
    !originId ||
    (destinationId == null && !destinationCoordinates) ||
    (destinationId != null && String(originId) === String(destinationId))
  ) {
    return []
  }
  await loadPlaces()
  if (DEMO_MODE) {
    const journeys = demoJourneys.filter(
      (journey) =>
        journey.originId === String(originId) &&
        journey.destinationId === String(destinationId),
    )
    const fare = (journey) => journey.totalFare?.min ?? Number.MAX_SAFE_INTEGER
    const transfers = (journey) =>
      Math.max(0, journey.legs.filter((leg) => leg.type === 'bus').length - 1)
    journeys.sort((left, right) => {
      if (preference === 'cheapest') return fare(left) - fare(right)
      if (preference === 'fewest_transfers') return transfers(left) - transfers(right)
      return transfers(left) - transfers(right) || fare(left) - fare(right)
    })
    for (const journey of journeys) journeyCache.set(journey.id, journey)
    sessionStorage.setItem(SESSION_CACHE_KEY, JSON.stringify([...journeyCache.entries()]))
    return journeys
  }
  const results = await fetchJourneys({
    originStopId: originId,
    destinationStopId: destinationId,
    destinationCoordinates,
    preference,
  })
  const journeys = results.map((result) =>
    normalizeJourney(result, originId, destinationId, destinationCoordinates),
  )
  for (const journey of journeys) {
    journeyCache.set(journey.id, journey)
  }
  sessionStorage.setItem(
    SESSION_CACHE_KEY,
    JSON.stringify([...journeyCache.entries()]),
  )
  return journeys
}

export function getJourneyById(journeyId) {
  if (DEMO_MODE) return Promise.resolve(demoJourneysById[journeyId] ?? null)
  if (journeyCache.has(journeyId)) return Promise.resolve(journeyCache.get(journeyId))
  try {
    const persisted = new Map(
      JSON.parse(sessionStorage.getItem(SESSION_CACHE_KEY) || '[]'),
    )
    return Promise.resolve(persisted.get(journeyId) ?? null)
  } catch (error) {
    throw new Error('Saved journey data could not be read.', { cause: error })
  }
}
