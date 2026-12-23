/** Talks to the DueMate API. Only files in services/, and the hooks that listen for changes, use this. */

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/+$/, '')
const TOKEN_KEY = 'duemate.token'
const CHANGED_KEY = 'duemate.changed'
/** Long enough for a sleeping free server to wake up. */
const TIMEOUT_MS = 90_000

/** An error whose message is safe to show to the user. */
export class ServiceError extends Error {
  name = 'ServiceError'
  /** The HTTP status, if the server answered. */
  readonly status: number | undefined

  constructor(message: string, status?: number) {
    super(message)
    this.status = status
  }
}

function readToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export const hasToken = () => readToken() !== null

export function saveToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch {
    throw new ServiceError('You cannot be signed in, because browser storage is full or blocked.')
  }
}

export function clearToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    throw new ServiceError('Browser storage is blocked.')
  }
}

type AccessLost = (reason: 'expired' | 'deactivated') => void
const accessListeners = new Set<AccessLost>()

/** Calls back when the server stops accepting the signed-in user. Returns an unsubscribe function. */
export function onAccessLost(listener: AccessLost): () => void {
  accessListeners.add(listener)
  return () => accessListeners.delete(listener)
}

/** Calls back when another tab changes something. Returns an unsubscribe function. */
export function subscribeToChanges(onChange: () => void): () => void {
  const listener = (event: StorageEvent) => {
    if (event.key === null || event.key === TOKEN_KEY || event.key === CHANGED_KEY) onChange()
  }
  window.addEventListener('storage', listener)
  return () => window.removeEventListener('storage', listener)
}

function tellOtherTabs(): void {
  try {
    localStorage.setItem(CHANGED_KEY, String(Date.now()))
  } catch {
    // Other tabs will catch up when they are reloaded.
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

async function send(path: string, method: Method, token: string | null, body?: unknown): Promise<unknown> {
  let response: Response
  let data: unknown
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method,
      headers: {
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token !== null && { Authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    data = await response.json().catch(() => undefined)
  } catch {
    throw new ServiceError('DueMate could not reach the server. Check your connection and try again.')
  }
  if (response.ok && data !== undefined) return data
  const message =
    typeof data === 'object' && data !== null && 'message' in data && typeof data.message === 'string'
      ? data.message
      : 'Something went wrong. Please try again.'
  throw new ServiceError(message, response.status)
}

/** For signing in and registering: sends no token. */
export async function publicPost<T>(path: string, body: unknown): Promise<T> {
  return (await send(path, 'POST', null, body)) as T
}

/** Sends a request as the signed-in user. */
export async function request<T>(path: string, method: Method = 'GET', body?: unknown): Promise<T> {
  const token = readToken()
  try {
    const data = await send(path, method, token, body)
    if (method !== 'GET') tellOtherTabs()
    return data as T
  } catch (error) {
    // Ignore a late answer about a token that has since been replaced or removed.
    if (error instanceof ServiceError && token === readToken()) {
      if (error.status === 401) {
        clearToken()
        accessListeners.forEach((listener) => listener('expired'))
      } else if (error.status === 403) {
        // Each role only calls its own routes, so a refusal means the account is deactivated.
        accessListeners.forEach((listener) => listener('deactivated'))
      }
    }
    throw error
  }
}
