import { createContext, useContext, useMemo, type ReactNode } from "react"
import type { ServerStatus } from "@/api/types"
import { usePolling } from "@/hooks/use-polling"
import { useAuth } from "./auth-context"

const STATUS_INTERVAL_MS = 3000

interface StatusValue {
  status: ServerStatus | undefined
  refresh: () => Promise<void>
}

const StatusContext = createContext<StatusValue | null>(null)

export function StatusProvider({ children }: { children: ReactNode }) {
  const { client } = useAuth()
  const { data, refresh } = usePolling(() => client.status(), STATUS_INTERVAL_MS, true, [client])
  const value = useMemo(() => ({ status: data, refresh }), [data, refresh])
  return <StatusContext.Provider value={value}>{children}</StatusContext.Provider>
}

export function useStatus(): StatusValue {
  const v = useContext(StatusContext)
  if (!v) throw new Error("useStatus must be used inside <StatusProvider>")
  return v
}
