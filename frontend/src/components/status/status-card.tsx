import type { ReactNode } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

/** Compact card used in the pinned summary row. */
export function StatusCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card size="sm" className="gap-1 [--card-spacing:--spacing(2.5)]">
      <CardHeader>
        <CardTitle className="text-[11px] uppercase tracking-wide text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-0.5">{children}</CardContent>
    </Card>
  )
}
