import { Badge } from "@/components/ui/badge"
import { useStatus } from "@/context/status-context"
import { formatUptime } from "@/lib/format"
import { AddressLink } from "./address-link"

export function AppHeader() {
  const { status } = useStatus()
  return (
    <header className="flex items-center gap-3 py-2">
      <h1 className="flex-1 text-base font-semibold">local-llm-media-server</h1>
      <Badge variant={status?.busy ? "secondary" : "outline"} className={status?.busy ? "text-amber-600" : "text-green-600"}>
        {status?.busy ? "busy" : "idle"}
      </Badge>
      {status && <AddressLink address={status.address} />}
      <span className="text-sm text-muted-foreground">{status ? formatUptime(status.uptime_s) : ""}</span>
    </header>
  )
}
