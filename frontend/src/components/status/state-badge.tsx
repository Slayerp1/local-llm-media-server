import { Badge } from "@/components/ui/badge"

export function StateBadge({ on, onLabel, offLabel }: { on: boolean | undefined; onLabel: string; offLabel: string }) {
  return <Badge variant="outline" className={on ? "text-green-600" : "text-muted-foreground"}>{on ? onLabel : offLabel}</Badge>
}
