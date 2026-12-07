import { useStatus } from "@/context/status-context"
import { Row } from "./row"
import { StateBadge } from "./state-badge"
import { StatusCard } from "./status-card"

export function ModelsCard() {
  const s = useStatus().status
  return (
    <StatusCard title="Models">
      <Row label={<>Whisper <span className="opacity-70">{s ? `${s.whisper.model} (${s.whisper.device})` : ""}</span></>}>
        <StateBadge on={s?.whisper.loaded} onLabel="loaded" offLabel="unloaded" />
      </Row>
      <Row label={<>ComfyUI <span className="opacity-70">{s ? `:${s.comfyui.port}` : ""}</span></>}>
        <StateBadge on={s?.comfyui.running} onLabel="running" offLabel="stopped" />
      </Row>
      <Row label="ComfyUI last model">{s?.comfyui.last_model?.replace(/\.(safetensors|gguf)$/, "") ?? "-"}</Row>
      <Row label="Image models">{s?.image_models.join(", ") ?? "-"}</Row>
    </StatusCard>
  )
}
