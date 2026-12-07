import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import type { LogName } from "@/api/types"
import { isMobileNow } from "@/hooks/use-is-mobile"

/** "status" (System / GPU / Models cards and VRAM buttons) is its own tab on phones only; on wider screens those stay pinned above the tabs. */
export type MainTab = "status" | "history" | "logs"
/** The tab that is actually shown: desktop has no Status tab, so a stored "status" falls back to history. */
export const effectiveTab = (tab: MainTab, mobile: boolean): MainTab => (!mobile && tab === "status" ? "history" : tab)
export type HistoryTab = "transcriptions" | "images"

interface UiValue {
  mainTab: MainTab
  setMainTab: (t: MainTab) => void
  historyTab: HistoryTab
  setHistoryTab: (t: HistoryTab) => void
  logName: LogName
  setLogName: (n: LogName) => void
  autoRefresh: boolean
  setAutoRefresh: (v: boolean) => void
}

const UiContext = createContext<UiValue | null>(null)

/** Remembers a UI choice for the browser tab (sessionStorage). */
function useStored<T extends string>(key: string, initial: T, allowed: readonly T[]) {
  const [value, setValue] = useState<T>(() => {
    const s = sessionStorage.getItem(key) as T | null
    return s && allowed.includes(s) ? s : initial
  })
  const set = useCallback((v: T) => { sessionStorage.setItem(key, v); setValue(v) }, [key])
  return [value, set] as const
}

export function UiProvider({ children }: { children: ReactNode }) {
  const [mainTab, setMainTab] = useStored<MainTab>("media_tab", isMobileNow() ? "status" : "history", ["status", "history", "logs"])
  const [historyTab, setHistoryTab] = useStored<HistoryTab>("media_hist", "transcriptions", ["transcriptions", "images"])
  const [logName, setLogName] = useStored<LogName>("media_log", "whisper", ["whisper", "server", "comfyui"])
  const [autoRefresh, setAutoRefresh] = useState(true)

  const value = useMemo(
    () => ({ mainTab, setMainTab, historyTab, setHistoryTab, logName, setLogName, autoRefresh, setAutoRefresh }),
    [mainTab, setMainTab, historyTab, setHistoryTab, logName, setLogName, autoRefresh],
  )
  return <UiContext.Provider value={value}>{children}</UiContext.Provider>
}

export function useUi(): UiValue {
  const v = useContext(UiContext)
  if (!v) throw new Error("useUi must be used inside <UiProvider>")
  return v
}
