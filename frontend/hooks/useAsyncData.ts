import { useCallback, useEffect, useState } from 'react'
import { subscribeToChanges } from '../services/api'
import { errorMessage } from '../utils/errors'

interface State<T> {
  data?: T
  error?: string
}

/**
 * Loads data from a service, and reloads it when another tab changes something.
 * `load` must be a stable function: module level, or wrapped in useCallback.
 */
export function useAsyncData<T>(load: () => Promise<T>) {
  const [state, setState] = useState<State<T>>({})
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let current = true
    load().then(
      (data) => current && setState({ data }),
      (error: unknown) =>
        current &&
        // A failed quiet reload keeps what is already on screen.
        setState((state) => (state.data === undefined ? { error: errorMessage(error) } : state)),
    )
    return () => {
      current = false
    }
  }, [load, version])

  /** Reloads quietly, keeping the current data on screen. */
  const refresh = useCallback(() => setVersion((value) => value + 1), [])

  /** Reloads from an error, showing the loading state again. */
  const retry = useCallback(() => {
    setState({})
    refresh()
  }, [refresh])

  const setData = useCallback((data: T) => setState({ data }), [])
  const updateData = useCallback(
    (change: (data: T) => T) =>
      setState((state) => (state.data === undefined ? state : { data: change(state.data) })),
    [],
  )

  useEffect(() => subscribeToChanges(refresh), [refresh])

  return {
    data: state.data,
    error: state.error,
    loading: state.data === undefined && state.error === undefined,
    refresh,
    retry,
    setData,
    updateData,
  }
}
