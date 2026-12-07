import { CountersCard } from "./counters-card"
import { GpuCard } from "./gpu-card"
import { ModelsCard } from "./models-card"

export function StatusCards() {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-3">
      <GpuCard />
      <ModelsCard />
      <CountersCard />
    </div>
  )
}
