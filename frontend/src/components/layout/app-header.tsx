import { Badge } from "@/components/ui/badge"
import { useStatus } from "@/context/status-context"
import { formatUptime } from "@/lib/format"
import { AddressLink } from "./address-link"

export function AppHeader() {
  const { status } = useStatus()
  return (
    <header className="flex items-center gap-3 py-2">
      <h1 aria-label="local-llm-media-server" className="flex flex-1 items-center gap-2 text-base font-semibold">
        <img src="/logo.svg" alt="" className="size-6" />
        {/* Short alias (LLMS) on mobile, full name from the sm breakpoint up. */}
        <span aria-hidden className="sm:hidden">LLMS</span>
        <span aria-hidden className="hidden sm:inline">local-llm-media-server</span>
      </h1>
      <Badge variant={status?.busy ? "secondary" : "outline"} className={status?.busy ? "text-amber-600" : "text-green-600"}>
        {status?.busy ? "busy" : "idle"}
      </Badge>
      {status && <AddressLink address={status.address} />}
      <span className="text-sm text-muted-foreground">{status ? formatUptime(status.uptime_s) : ""}</span>
    </header>
  )
}
