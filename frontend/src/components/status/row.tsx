import type { ReactNode } from "react"

export function Row({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-2 py-0 text-[13px] leading-5">
      <span className="text-muted-foreground">{label}</span>
      <span>{children}</span>
    </div>
  )
}
