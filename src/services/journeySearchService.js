import { demoJourneys, demoJourneysById } from '../data/demoJourneys.js'
import { sortJourneysByTransfers } from '../utils/journeyHelpers.js'

/**
 * Local journey search. Later replace with a backend journey-search endpoint.
 */
export function searchJourneys({ originId, destinationId, filter = 'all' } = {}) {
  if (!originId || !destinationId) {
    return []
  }

  let matches = demoJourneys.filter(
    (journey) =>
      journey.originId === originId && journey.destinationId === destinationId,
  )

  if (filter === 'direct') {
    matches = matches.filter((journey) => journey.journeyType === 'direct')
  } else if (filter === 'one-transfer') {
    matches = matches.filter((journey) => journey.journeyType === 'one-transfer')
  }

  return sortJourneysByTransfers(matches)
}

export function getJourneyById(journeyId) {
  return demoJourneysById[journeyId] ?? null
}
