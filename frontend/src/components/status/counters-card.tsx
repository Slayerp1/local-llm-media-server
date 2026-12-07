import { useStatus } from "@/context/status-context"
import { Row } from "./row"
import { StatusCard } from "./status-card"

export function CountersCard() {
  const status = useStatus().status
  const stats = status?.stats
  return (
    <StatusCard title="Counters">
      <Row label="Transcriptions"><b>{stats?.transcriptions ?? 0}</b></Row>
      <Row label="Images"><b>{stats?.images ?? 0}</b></Row>
      <Row label="Errors"><b>{stats?.errors ?? 0}</b></Row>
    </StatusCard>
  )
}
