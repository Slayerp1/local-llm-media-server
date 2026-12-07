import { useState } from "react"
import { toast } from "sonner"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription } from "@/components/ui/card"
import type { UnloadTarget } from "@/api/types"
import { useAuth } from "@/context/auth-context"
import { useStatus } from "@/context/status-context"
import { IdleTimer } from "./idle-timer"

const ACTIONS: { target: UnloadTarget; label: string }[] = [
  { target: "whisper", label: "Unload Whisper" },
  { target: "comfyui", label: "Free ComfyUI models" },
  { target: "comfyui_stop", label: "Stop ComfyUI" },
]

export function FreeVramCard() {
  const { client } = useAuth()
  const { status, refresh } = useStatus()
  const [pending, setPending] = useState(false)

  const run = async (target: UnloadTarget) => {
    setPending(true)
    try {
      const { unloaded } = await client.unload(target)
      toast.success(unloaded.length ? `Unloaded: ${unloaded.join(", ")}` : "Nothing to unload.")
      await refresh()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e))
    } finally {
      setPending(false)
    }
  }

  return (
    <Card size="sm" className="[--card-spacing:--spacing(2)]">
      <CardContent className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Free VRAM</span>
          <div className="flex flex-wrap gap-2">
            {ACTIONS.map((a) => (
              <Button key={a.target} size="sm" variant="outline" disabled={pending} onClick={() => run(a.target)}>
                {a.label}
                {a.target === "whisper" && (
                  <IdleTimer active={status?.whisper.loaded} seconds={status?.whisper.unload_in_s} busy={status?.busy} />
                )}
                {a.target === "comfyui_stop" && (
                  <IdleTimer active={status?.comfyui.running} seconds={status?.comfyui.unload_in_s} busy={status?.busy} />
                )}
              </Button>
            ))}
            <AlertDialog>
              <AlertDialogTrigger render={<Button size="sm" variant="destructive" disabled={pending}>Unload everything</Button>} />
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Unload everything?</AlertDialogTitle>
                  <AlertDialogDescription>Whisper is unloaded and ComfyUI is stopped. Both reload on the next request.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => run("all")}>Unload</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
        <CardDescription className="text-xs">
          {status ? `Auto-unload after ${Math.round(status.whisper.idle_timeout_s / 60)} min idle (Whisper), ${Math.round(status.comfyui.idle_timeout_s / 60)} min (ComfyUI). ` : ""}
          Manual unload is refused while a request runs.
        </CardDescription>
      </CardContent>
    </Card>
  )
}
