import { users as seededUsers } from '../user.js'

const ACCOUNTS_KEY = 'busbondhu.auth.accounts'
const SESSION_KEY = 'busbondhu.auth.session'

function readStoredAccounts() {
  try {
    const accounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) ?? '[]')
    return Array.isArray(accounts) ? accounts : []
  } catch {
    return []
  }
}

function getAllUsers() {
  return [...seededUsers, ...readStoredAccounts()]
}

function toPublicUser(user) {
  return user ? { id: user.id, name: user.name } : null
}

export function getCurrentUser() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null')
    return toPublicUser(getAllUsers().find((user) => user.id === session?.userId))
  } catch {
    return null
  }
}

export function signIn(name, password) {
  const normalizedName = String(name ?? '').trim().toLocaleLowerCase()
  const user = getAllUsers().find(
    (account) =>
      account.name.toLocaleLowerCase() === normalizedName &&
      account.password === password,
  )

  if (!user) return null

  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id }))
  return toPublicUser(user)
}

export function createAccount(name, password) {
  const cleanName = String(name ?? '').trim()
  const cleanPassword = String(password ?? '')

  if (!cleanName || cleanPassword.length < 8) {
    return { error: 'invalid-details' }
  }

  if (
    getAllUsers().some(
      (user) => user.name.toLocaleLowerCase() === cleanName.toLocaleLowerCase(),
    )
  ) {
    return { error: 'name-taken' }
  }

  const user = {
    id: globalThis.crypto?.randomUUID?.() ?? `user-${Date.now()}`,
    name: cleanName,
    password: cleanPassword,
  }
  const accounts = readStoredAccounts()
  accounts.push(user)
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id }))

  return { user: toPublicUser(user) }
}

export function signOut() {
  localStorage.removeItem(SESSION_KEY)
}