import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useTranscriptions } from "@/hooks/use-history"
import { formatTime } from "@/lib/format"
import { CopyButton } from "./copy-button"
import { HistoryToolbar } from "./history-toolbar"

export function TranscriptionsTable() {
  const [limit, setLimit] = useState(50)
  const [filter, setFilter] = useState("")
  const { data = [], loading } = useTranscriptions(limit)

  const f = filter.toLowerCase()
  const rows = data.filter((e) => !f || (e.text || e.error || "").toLowerCase().includes(f) || (e.file || "").toLowerCase().includes(f))

  return (
    <>
      <HistoryToolbar info={`${rows.length} of ${data.length} shown`} placeholder="search text or file"
                      filter={filter} onFilter={setFilter} limit={limit} onLimit={setLimit} />
      <Table className="table-fixed">
        <TableHeader>
          <TableRow>
            {[["Time", "w-40"], ["File / client", "w-56"], ["Lang", "w-16"], ["Audio", "w-20"], ["Took", "w-28"], ["Text", ""], ["", "w-20"]].map(([h, w], i) => <TableHead key={i} className={w}>{h}</TableHead>)}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <TableRow><TableCell colSpan={7} className="text-muted-foreground">{loading ? "Loading..." : "No transcription requests yet."}</TableCell></TableRow>
          )}
          {rows.map((e) => (
            <TableRow key={`${e.ts}-${e.file}-${e.client}`} className="align-top">
              <TableCell className="whitespace-normal">{formatTime(e.ts)}</TableCell>
              <TableCell className="text-xs whitespace-pre-wrap break-all">{`${e.file ?? "-"}\n${e.client ?? ""}`}</TableCell>
              <TableCell>{e.ok ? e.language : "-"}</TableCell>
              <TableCell>{e.ok ? `${e.audio_s} s` : "-"}</TableCell>
              <TableCell className="whitespace-normal">
                {e.ok ? `${e.took_s} s${(e.queued_s ?? 0) > 0.5 ? ` (+${e.queued_s} queued)` : ""}` : "-"}
              </TableCell>
              <TableCell className={`whitespace-pre-wrap break-words ${e.ok ? "" : "text-destructive"}`}>
                {e.ok ? (e.text ?? "(text logging is off)") : `Error: ${e.error}`}
              </TableCell>
              <TableCell>{e.ok && e.text ? <CopyButton text={e.text} /> : null}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  )
}
