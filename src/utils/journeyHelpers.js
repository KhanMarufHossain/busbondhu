export function getBusLegs(journey) {
  return (journey?.legs ?? []).filter((leg) => leg.type === 'bus')
}

export function getLastMileLegs(journey) {
  return (journey?.legs ?? []).filter((leg) => leg.type === 'last-mile')
}

export function getTransferCount(journey) {
  if (Number.isInteger(journey?.transfers)) return journey.transfers
  if (journey?.journeyType === 'one-transfer') return 1
  if (journey?.journeyType === 'direct') return 0
  const busLegs = getBusLegs(journey)
  return Math.max(0, busLegs.length - 1)
}

export function isDirectJourney(journey) {
  return getTransferCount(journey) === 0
}

export function getPrimaryLastMile(journey) {
  const legs = getLastMileLegs(journey)
  return legs[0] ?? null
}

export function getJourneyRouteNames(journey) {
  return getBusLegs(journey)
    .map((leg) => leg.routeName)
    .filter(Boolean)
}

export function getAllGeometry(journey) {
  return (journey?.legs ?? [])
    .flatMap((leg) => leg.geometry ?? [])
    .filter((point) => Array.isArray(point) && point.length >= 2)
}

export function hasGeometry(journey) {
  return getAllGeometry(journey).length >= 2
}

export function getHandoffPoints(journey, placesById) {
  const points = []
  const legs = journey?.legs ?? []

  for (let i = 0; i < legs.length; i += 1) {
    const leg = legs[i]
    const next = legs[i + 1]
    if (!next) continue

    const isBusTransfer =
      leg.type === 'bus' && (next.type === 'bus' || next.type === 'transfer')
    const isLastMileHandoff = leg.type === 'bus' && next.type === 'last-mile'
    const walkTransferHandoff = leg.type === 'transfer' && next.type === 'bus'

    if (isBusTransfer || isLastMileHandoff || walkTransferHandoff) {
      const placeId = leg.toPlaceId
      const place = placesById?.[placeId]
      const coords =
        place?.coordinates ??
        leg.geometry?.[leg.geometry.length - 1] ??
        next.geometry?.[0]

      if (coords && !points.some((point) => point.placeId === placeId)) {
        points.push({
          id: `${leg.id}-handoff`,
          kind: isBusTransfer ? 'transfer' : 'handoff',
          placeId,
          placeName: place?.displayName ?? 'Interchange',
          coordinates: coords,
        })
      }
    }
  }

  return points
}

export function buildJourneySequence(journey) {
  const parts = []
  const legs = journey?.legs ?? []
  const modeLabels = {
    rickshaw: 'Rickshaw',
    walking: 'Walking',
    cng: 'CNG',
  }

  legs.forEach((leg) => {
    if (leg.type === 'bus') {
      parts.push(leg.routeName || 'Bus')
    } else if (leg.type === 'last-mile') {
      parts.push(modeLabels[leg.mode] ?? leg.mode ?? 'Last mile')
    } else if (leg.type === 'transfer') {
      parts.push('Walk to transfer')
    }
  })

  return parts.join(' → ')
}

export function sortJourneysByTransfers(journeys) {
  return [...journeys].sort((a, b) => {
    const transferDiff = getTransferCount(a) - getTransferCount(b)
    if (transferDiff !== 0) return transferDiff
    return (a.totalDistanceKm ?? 0) - (b.totalDistanceKm ?? 0)
  })
}
