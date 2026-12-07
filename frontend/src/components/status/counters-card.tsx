import { AlertTriangle, FileAudio, Image } from "lucide-react"
import { useStatus } from "@/context/status-context"
import { Row } from "./row"
import { StatusCard } from "./status-card"

export function CountersCard() {
  const status = useStatus().status
  const stats = status?.stats
  return (
    <StatusCard title="Counters">
      <Row icon={FileAudio} label="Transcriptions"><b>{stats?.transcriptions ?? 0}</b></Row>
      <Row icon={Image} label="Images"><b>{stats?.images ?? 0}</b></Row>
      <Row icon={AlertTriangle} label="Errors"><b>{stats?.errors ?? 0}</b></Row>
    </StatusCard>
  )
}
