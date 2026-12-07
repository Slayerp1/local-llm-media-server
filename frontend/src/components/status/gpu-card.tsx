import { Progress } from "@/components/ui/progress"
import { useStatus } from "@/context/status-context"
import { Row } from "./row"
import { StatusCard } from "./status-card"

export function GpuCard() {
  const gpu = useStatus().status?.gpu
  return (
    <StatusCard title="GPU">
      <div className="truncate text-base font-semibold leading-tight">{gpu ? gpu.name : "No GPU detected"}</div>
      <Progress value={gpu ? (100 * gpu.mem_used_mb) / gpu.mem_total_mb : 0} />
      <Row label="VRAM">{gpu ? `${gpu.mem_used_mb} / ${gpu.mem_total_mb} MB` : "-"}</Row>
      <Row label="Load / temp">{gpu ? `${gpu.util_percent} % · ${gpu.temp_c} °C` : "-"}</Row>
    </StatusCard>
  )
}
