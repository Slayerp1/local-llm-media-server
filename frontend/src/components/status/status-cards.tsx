import { GpuCard } from "./gpu-card"
import { ModelsCard } from "./models-card"
import { SystemCard } from "./system-card"

export function StatusCards() {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-3">
      <SystemCard />
      <GpuCard />
      <ModelsCard />
    </div>
  )
}
