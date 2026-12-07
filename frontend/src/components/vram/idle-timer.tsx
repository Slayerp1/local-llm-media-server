import { formatCountdown, useCountdown } from "@/hooks/use-countdown"

/** Time left until the automatic idle unload, shown inside the matching button: "9:47" (amber under a minute). */
export function IdleTimer({ active, seconds, busy }: { active: boolean | undefined; seconds: number | null | undefined; busy: boolean | undefined }) {
  const left = useCountdown(seconds)
  if (!active) return null
  if (busy) return <span className="ml-1 text-xs text-amber-600">in use</span>
  if (left == null) return null
  return (
    <span className={`ml-1 text-xs tabular-nums ${left <= 60 ? "text-amber-600" : "text-muted-foreground"}`}
          title="Automatic unload after the idle timeout">
      auto in {formatCountdown(left)}
    </span>
  )
}
