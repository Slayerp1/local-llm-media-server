import { useAuth } from "@/context/auth-context"
import { useUi } from "@/context/ui-context"
import { usePolling } from "./use-polling"

const LOG_INTERVAL_MS = 3000

export function useLogTail(lines: number) {
  const { client } = useAuth()
  const { logName, autoRefresh } = useUi()
  return usePolling(() => client.logTail(logName, lines), LOG_INTERVAL_MS, autoRefresh, [client, logName, lines])
}
