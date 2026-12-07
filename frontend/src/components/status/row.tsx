import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

export function Row({ label, icon: Icon, children }: { label: ReactNode; icon?: LucideIcon; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-2 py-0 text-[13px] leading-5">
      <span className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
        {Icon && <Icon aria-hidden className="size-3.5 shrink-0" />}
        {label}
      </span>
      <span className="min-w-0 text-right">{children}</span>
    </div>
  )
}
