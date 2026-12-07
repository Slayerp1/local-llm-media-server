import { Activity, MemoryStick } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { useStatus } from "@/context/status-context"
import { Row } from "./row"
import { StatusCard } from "./status-card"
import { VendorLogo } from "./vendor-logo"

/** "AMD Ryzen 7 5700G with Radeon Graphics" -> "AMD Ryzen 7 5700G"; "13th Gen Intel(R) Core(TM) i7-13700K" -> "Intel Core i7-13700K". */
export function shortCpuName(name: string): string {
  return name
    .replace(/\((R|TM)\)/gi, "")
    .replace(/\s+with\s+.*graphics.*$/i, "")
    .replace(/\s+\d+-Core Processor$/i, "")
    .replace(/\s+CPU\b.*$/i, "")
    .replace(/^\d+(st|nd|rd|th) Gen\s+/i, "")
    .replace(/\s+/g, " ")
    .trim() || name
}

export function SystemCard() {
  const system = useStatus().status?.system
  const cpu = system?.cpu
  const ram = system?.ram
  return (
    <StatusCard title="System">
      <div className="flex items-center gap-2">
        {cpu && <VendorLogo name={cpu.name} />}
        <div className="min-w-0 break-words text-base font-semibold leading-tight" title={cpu?.name}>{cpu ? shortCpuName(cpu.name) : "No system info"}</div>
      </div>
      <Progress value={ram ? (100 * ram.used_mb) / ram.total_mb : 0} />
      <Row label="RAM" icon={MemoryStick}>{ram ? `${ram.used_mb} / ${ram.total_mb} MB` : "-"}</Row>
      <Row label="CPU load" icon={Activity}>{cpu ? `${cpu.util_percent} % · ${cpu.threads} threads` : "-"}</Row>
    </StatusCard>
  )
}
