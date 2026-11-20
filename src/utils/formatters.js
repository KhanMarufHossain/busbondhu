const CONFIDENCE_LABELS = {
  official: 'Official',
  verified: 'Verified',
  reported: 'Reported',
  estimated: 'Estimated',
}

export function formatConfidence(value) {
  if (!value) return 'Estimated'
  return CONFIDENCE_LABELS[value] ?? value
}

export function formatDistanceKm(value) {
  if (value == null || Number.isNaN(Number(value))) return null
  return `${Number(value).toFixed(1)} km`
}

export function formatFareRange(fare) {
  if (!fare) return null
  const currency = fare.currency === 'BDT' ? '৳' : `${fare.currency} `
  if (fare.min != null && fare.max != null && fare.min !== fare.max) {
    return `${currency}${fare.min}–${fare.max}`
  }
  const amount = fare.min ?? fare.max
  if (amount == null) return null
  return `${currency}${amount}`
}

export function formatLastMileMode(mode) {
  if (!mode) return null
  const labels = {
    rickshaw: 'Rickshaw',
    walking: 'Walking',
    cng: 'CNG',
  }
  return labels[mode] ?? mode
}

export function normalizeSearchText(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
}

export function titleCaseMode(mode) {
  return formatLastMileMode(mode) ?? mode
}
