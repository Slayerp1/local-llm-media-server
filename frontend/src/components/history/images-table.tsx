import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useImages } from "@/hooks/use-history"
import { formatTime } from "@/lib/format"
import { CopyButton } from "./copy-button"
import { HistoryToolbar } from "./history-toolbar"
import { OpenImageButton } from "./open-image-button"

export function ImagesTable() {
  const [limit, setLimit] = useState(50)
  const [filter, setFilter] = useState("")
  const { data = [], loading } = useImages(limit)

  const f = filter.toLowerCase()
  const rows = data.filter((e) => !f || (e.prompt || "").toLowerCase().includes(f) || (e.model || "").toLowerCase().includes(f))

  return (
    <>
      <HistoryToolbar info={`${rows.length} of ${data.length} shown`} placeholder="search prompt or model"
                      filter={filter} onFilter={setFilter} limit={limit} onLimit={setLimit} />
      <Table className="table-fixed">
        <TableHeader>
          <TableRow>
            {[["Time", "w-40"], ["Client", "w-32"], ["Model", "w-28"], ["Size", "w-32"], ["Took", "w-20"], ["Prompt", ""], ["", "w-36"]].map(([h, w], i) => <TableHead key={i} className={w}>{h}</TableHead>)}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <TableRow><TableCell colSpan={7} className="text-muted-foreground">{loading ? "Loading..." : "No image requests yet."}</TableCell></TableRow>
          )}
          {rows.map((e) => (
            <TableRow key={`${e.ts}-${e.seed}-${e.client}`} className="align-top">
              <TableCell className="whitespace-normal">{formatTime(e.ts)}</TableCell>
              <TableCell className="text-xs">{e.client || "-"}</TableCell>
              <TableCell>{e.model || "-"}</TableCell>
              <TableCell className="text-xs whitespace-pre-wrap">{`${e.size || "-"}${e.n > 1 ? ` x${e.n}` : ""}\nseed ${e.seed}`}</TableCell>
              <TableCell>{e.took_s != null ? `${e.took_s} s` : "-"}</TableCell>
              <TableCell className={`whitespace-pre-wrap break-words ${e.ok ? "" : "text-destructive"}`}>
                {e.ok ? e.prompt : `${e.prompt}\nError: ${e.error}`}
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  <CopyButton text={e.prompt} />
                  {(e.files ?? []).map((name) => <OpenImageButton key={name} name={name} />)}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  )
}
