const API_ROOT = (import.meta.env.VITE_BUS_BONDHU_API_URL ||
  'https://exercise-cumulative-northern-switches.trycloudflare.com').replace(/\/$/, '')

async function request(path) {
  const response = await fetch(`${API_ROOT}${path}`)
  if (!response.ok) {
    throw new Error(`BusBondhu API request failed (${response.status})`)
  }
  return response.json()
}

export function getApiRoot() {  
  return API_ROOT
}

export function fetchStops() {
  return request('/stops')
}

export function fetchRoutes() {
  return request('/routes')
}

export function fetchRouteStops(routeId) {
  return request(`/routes/${encodeURIComponent(routeId)}/stops`)
}

export function searchRouteFares(originStopId, destinationStopId) {
  const params = new URLSearchParams({
    origin_stop_id: String(originStopId),
    dest_stop_id: String(destinationStopId),
  })
  return request(`/search?${params.toString()}`)
}
