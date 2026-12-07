import { AudioLines, Box, History, Image } from "lucide-react"
import { useStatus } from "@/context/status-context"
import { Row } from "./row"
import { StateBadge } from "./state-badge"
import { StatusCard } from "./status-card"

export function ModelsCard() {
  const s = useStatus().status
  return (
    <StatusCard title="Models">
      <Row icon={AudioLines} label={<>Whisper <span className="opacity-70">{s ? `${s.whisper.model} (${s.whisper.device})` : ""}</span></>}>
        <StateBadge on={s?.whisper.loaded} onLabel="loaded" offLabel="unloaded" />
      </Row>
      <Row icon={Image} label={<>ComfyUI <span className="opacity-70">{s ? `:${s.comfyui.port}` : ""}</span></>}>
        <StateBadge on={s?.comfyui.running} onLabel="running" offLabel="stopped" />
      </Row>
      <Row icon={History} label="ComfyUI last model">{s?.comfyui.last_model?.replace(/\.(safetensors|gguf)$/, "") ?? "-"}</Row>
      <Row icon={Box} label="Image models">{s?.image_models.join(", ") ?? "-"}</Row>
    </StatusCard>
  )
}
