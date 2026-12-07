import { useEffect, useState } from "react"

/** Smooth per-second countdown from a value that is only refreshed every few seconds by polling. */
export function useCountdown(seconds: number | null | undefined): number | null {
  const [now, setNow] = useState(() => Date.now())
  const [deadline, setDeadline] = useState<number | null>(null)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDeadline(seconds == null ? null : Date.now() + seconds * 1000)
    setNow(Date.now())
  }, [seconds])

  useEffect(() => {
    if (deadline == null) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [deadline])

  return deadline == null ? null : Math.max(0, Math.ceil((deadline - now) / 1000))
}

export function formatCountdown(s: number): string {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
}
