import { Activity, MemoryStick } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { useStatus } from "@/context/status-context"
import { Row } from "./row"
import { StatusCard } from "./status-card"
import { VendorLogo } from "./vendor-logo"

export function GpuCard() {
  const gpu = useStatus().status?.gpu
  return (
    <StatusCard title="GPU">
      <div className="flex items-center gap-2">
        {gpu && <VendorLogo name={gpu.name} />}
        <div className="truncate text-base font-semibold leading-tight">{gpu ? gpu.name : "No GPU detected"}</div>
      </div>
      <Progress value={gpu ? (100 * gpu.mem_used_mb) / gpu.mem_total_mb : 0} />
      <Row label="VRAM" icon={MemoryStick}>{gpu ? `${gpu.mem_used_mb} / ${gpu.mem_total_mb} MB` : "-"}</Row>
      <Row label="Load / temp" icon={Activity}>{gpu ? `${gpu.util_percent} % · ${gpu.temp_c} °C` : "-"}</Row>
    </StatusCard>
  )
}
