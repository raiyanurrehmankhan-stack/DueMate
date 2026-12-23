/**
 * localStorage access for the services. Nothing outside services/ should import this,
 * so swapping in a REST API only touches this folder.
 */

const PREFIX = 'duemate.'
const SIMULATED_LATENCY_MS = 150

/** An error whose message is safe to show to the user. */
export class ServiceError extends Error {
  name = 'ServiceError'
}

/** Stands in for network time, so loading states behave as they will with a real API. */
export function simulateRequest(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, SIMULATED_LATENCY_MS))
}

export function readValue<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw === null ? null : (JSON.parse(raw) as T)
  } catch {
    throw new ServiceError('Your saved data could not be read from this browser.')
  }
}

export function writeValue(key: string, value: unknown): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    throw new ServiceError('Your change could not be saved. Browser storage is full or blocked.')
  }
}

export function removeValue(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key)
  } catch {
    throw new ServiceError('Browser storage is blocked.')
  }
}

/** Reads a list, writing the sample data the first time the app runs. */
export function readCollection<T>(key: string, createSample: () => T[]): T[] {
  const stored = readValue<T[]>(key)
  if (stored === null) {
    const sample = createSample()
    writeValue(key, sample)
    return sample
  }
  if (!Array.isArray(stored)) {
    throw new ServiceError('Your saved data could not be read from this browser.')
  }
  return stored
}

/** Calls back when another tab changes DueMate's data. Returns an unsubscribe function. */
export function subscribeToChanges(onChange: () => void): () => void {
  const listener = (event: StorageEvent) => {
    if (event.key === null || event.key.startsWith(PREFIX)) onChange()
  }
  window.addEventListener('storage', listener)
  return () => window.removeEventListener('storage', listener)
}
