import { useCallback, useEffect, useRef, useState } from "react"

/** Runs `fn` now and then every `intervalMs` (when `enabled`); keeps the latest data, error and a manual refresh. */
export function usePolling<T>(fn: () => Promise<T>, intervalMs: number, enabled = true, deps: readonly unknown[] = []) {
  const [data, setData] = useState<T | undefined>()
  const [error, setError] = useState<Error | undefined>()
  const [loading, setLoading] = useState(true)
  const fnRef = useRef(fn)
  fnRef.current = fn

  const refresh = useCallback(async () => {
    try {
      setData(await fnRef.current())
      setError(undefined)
    } catch (e) {
      setError(e as Error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!enabled) return
    refresh()
    const id = setInterval(refresh, intervalMs)
    return () => clearInterval(id)
    // `deps` restarts polling (and fetches immediately) when what is being fetched changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh, intervalMs, enabled, ...deps])

  return { data, error, loading, refresh }
}
