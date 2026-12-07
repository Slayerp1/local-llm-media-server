import { useAuth } from "@/context/auth-context"
import { useUi } from "@/context/ui-context"
import { usePolling } from "./use-polling"

const HISTORY_INTERVAL_MS = 5000

export function useTranscriptions(n: number) {
  const { client } = useAuth()
  const { autoRefresh } = useUi()
  return usePolling(() => client.transcriptions(n), HISTORY_INTERVAL_MS, autoRefresh, [client, n])
}

export function useImages(n: number) {
  const { client } = useAuth()
  const { autoRefresh } = useUi()
  return usePolling(() => client.images(n), HISTORY_INTERVAL_MS, autoRefresh, [client, n])
}
