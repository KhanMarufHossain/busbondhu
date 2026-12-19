import { getApiRoot } from './busBondhuApi.js'

const TOKEN_KEY = 'busbondhu.auth.token'

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { Accept: 'application/json' }
  if (body && !(body instanceof URLSearchParams)) {
    headers['Content-Type'] = 'application/json'
  }
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${getApiRoot()}${path}`, {
      method,
      headers,
      body: body instanceof URLSearchParams
        ? body
        : body
          ? JSON.stringify(body)
          : undefined,
    })
  } catch (error) {
    throw new Error(
      'Could not reach the BusBondhu API. Check that the backend is available and allows this app in its CORS settings.',
      { cause: error },
    )
  }

  const responseText = await response.text()
  let data
  try {
    data = responseText ? JSON.parse(responseText) : null
  } catch {
    data = responseText
  }

  if (!response.ok) {
    const detail = typeof data?.detail === 'string'
      ? data.detail
      : Array.isArray(data?.detail)
        ? data.detail.map((item) => item.msg).filter(Boolean).join(' ')
        : null
    const error = new Error(detail || `Authentication request failed (${response.status}).`)
    error.status = response.status
    throw error
  }

  return data
}

function normalizeUser(data) {
  const profile = data?.user ?? data
  const username = profile?.username ?? profile?.name ?? profile?.email
  if (typeof username !== 'string' || !username.trim()) {
    throw new Error('The BusBondhu API returned an invalid user profile.')
  }

  return {
    id: profile.id == null ? username : String(profile.id),
    name: username,
    email: typeof profile.email === 'string' ? profile.email : '',
    role: typeof profile.role === 'string' ? profile.role : '',
  }
}

export function registerAccount(username, email, password) {
  return request('/auth/register', {
    method: 'POST',
    body: { username, email, password },
  })
}

export async function signIn(username, password) {
  const body = new URLSearchParams({
    grant_type: 'password',
    username,
    password,
  })
  const data = await request('/auth/login', { method: 'POST', body })
  const token = data?.access_token
  if (typeof token !== 'string' || !token.trim()) {
    throw new Error('The BusBondhu API did not return an access token.')
  }

  const user = normalizeUser(data)
  localStorage.setItem(TOKEN_KEY, token)
  return user
}

export async function getCurrentUser() {
  const token = localStorage.getItem(TOKEN_KEY)
  if (!token) return null

  try {
    return normalizeUser(await request('/auth/me', { token }))
  } catch (error) {
    if (error.status === 401) {
      localStorage.removeItem(TOKEN_KEY)
      return null
    }
    throw error
  }
}

export function signOut() {
  localStorage.removeItem(TOKEN_KEY)
}
