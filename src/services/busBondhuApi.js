const API_ROOT = (import.meta.env.VITE_BUS_BONDHU_API_URL ||
  'http://127.0.0.1:8000').replace(/\/$/, '')
const TOKEN_KEY = 'busbondhu.auth.token'

export async function requestApi(
  path,
  { method = 'GET', body, authenticated = false, signal } = {},
) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (authenticated) {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) throw new Error('Sign in before submitting this request.')
    headers.Authorization = `Bearer ${token}`
  }

  let response
  try {
    response = await fetch(`${API_ROOT}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (error?.name === 'AbortError') throw error
    throw new Error(
      'Could not reach the BusBondhu API. Check the backend URL and availability.',
      { cause: error },
    )
  }
  const text = await response.text()
  let data
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = text
  }
  if (!response.ok) {
    const detail = typeof data?.detail === 'string'
      ? data.detail
      : Array.isArray(data?.detail)
        ? data.detail.map((item) => item.msg).filter(Boolean).join(' ')
        : null
    const error = new Error(detail || `BusBondhu API request failed (${response.status}).`)
    error.status = response.status
    throw error
  }
  return data
}

export function getApiRoot() {
  return API_ROOT
}

export function fetchStops() {
  return requestApi('/stops')
}

export function searchStopSuggestions(query, { signal } = {}) {
  const params = new URLSearchParams({ query })
  return requestApi(`/stops/search?${params.toString()}`, { signal })
}

export function fetchRoutes() {
  return requestApi('/routes')
}

export function fetchRouteStops(routeId) {
  return requestApi(`/routes/${encodeURIComponent(routeId)}/stops`)
}

export function searchRouteFares(originStopId, destinationStopId) {
  const params = new URLSearchParams({
    origin_stop_id: String(originStopId),
    dest_stop_id: String(destinationStopId),
  })
  return requestApi(`/search?${params.toString()}`)
}

export function fetchJourneys({
  originStopId,
  destinationStopId,
  destinationCoordinates,
  preference = 'balanced',
  signal,
}) {
  const params = new URLSearchParams({
    origin_stop_id: String(originStopId),
    preference,
  })
  if (destinationStopId != null) {
    params.set('destination_stop_id', String(destinationStopId))
  } else if (destinationCoordinates) {
    params.set('destination_latitude', String(destinationCoordinates[0]))
    params.set('destination_longitude', String(destinationCoordinates[1]))
  }
  return requestApi(`/journeys/search?${params.toString()}`, { signal })
}

export function submitProposal(proposal) {
  return requestApi('/contributions/proposals', {
    method: 'POST',
    body: proposal,
    authenticated: true,
  })
}

export function submitAliasProposal(proposal) {
  return requestApi('/contributions/aliases', {
    method: 'POST',
    body: proposal,
    authenticated: true,
  })
}

export function fetchMyProposals() {
  return requestApi('/contributions/mine', { authenticated: true })
}

export function fetchOpenProposals() {
  return requestApi('/contributions/open', { authenticated: true })
}

export function voteOnProposal(proposalId, voteValue) {
  return requestApi(`/contributions/proposals/${proposalId}/votes`, {
    method: 'POST',
    body: { vote_value: voteValue },
    authenticated: true,
  })
}

export function submitFareReport(report) {
  return requestApi('/fare-reports', {
    method: 'POST',
    body: report,
    authenticated: true,
  })
}

export function submitIssueReport(report) {
  return requestApi('/issue-reports', {
    method: 'POST',
    body: report,
    authenticated: true,
  })
}

export function fetchIssueReports() {
  return requestApi('/admin/issue-reports', { authenticated: true })
}

export function resolveIssueReport(reportId) {
  return requestApi(`/admin/issue-reports/${reportId}/resolve`, {
    method: 'POST',
    authenticated: true,
  })
}

export function fetchPendingProposals() {
  return requestApi('/admin/proposals', { authenticated: true })
}

export function reviewProposal(proposalId, action) {
  return requestApi(`/admin/proposals/${proposalId}/review`, {
    method: 'POST',
    body: { action },
    authenticated: true,
  })
}

export function fetchEditHistory() {
  return requestApi('/admin/history', { authenticated: true })
}

export function rollbackHistory(historyId) {
  return requestApi(`/admin/history/${historyId}/rollback`, {
    method: 'POST',
    authenticated: true,
  })
}

export function updateAccountRole(userId, role) {
  return requestApi(`/admin/users/${userId}/role`, {
    method: 'PUT',
    body: { role },
    authenticated: true,
  })
}

export function fetchUsers() {
  return requestApi('/admin/users', { authenticated: true })
}
