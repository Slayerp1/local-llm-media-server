import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { ApiClient, ApiError } from "@/api/client"

type Phase = "checking" | "login" | "ready"

interface AuthValue {
  phase: Phase
  client: ApiClient
  error: string
  signIn: (key: string) => Promise<void>
  signOut: () => void
}

const AuthContext = createContext<AuthValue | null>(null)
const STORAGE_KEY = "media_key"      // sessionStorage: the key lives only in this browser tab

export function AuthProvider({ children }: { children: ReactNode }) {
  const [key, setKey] = useState(() => sessionStorage.getItem(STORAGE_KEY) ?? "")
  const [phase, setPhase] = useState<Phase>("checking")
  const [error, setError] = useState("")

  const signOut = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEY)
    setKey("")
    setPhase("login")
  }, [])

  const client = useMemo(() => new ApiClient(key, () => { setPhase("login") }), [key])

  // The server may run without authentication, so probe /status first.
  useEffect(() => {
    let cancelled = false
    client.status().then(
      () => !cancelled && setPhase("ready"),
      (e) => { if (!cancelled && !(e instanceof ApiError && e.status === 401)) { setError(e.message); setPhase("login") } },
    )
    return () => { cancelled = true }
  }, [client])

  const signIn = useCallback(async (candidate: string) => {
    setError("")
    try {
      await new ApiClient(candidate).status()
      sessionStorage.setItem(STORAGE_KEY, candidate)
      setKey(candidate)
      setPhase("ready")
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }, [])

  const value = useMemo(() => ({ phase, client, error, signIn, signOut }), [phase, client, error, signIn, signOut])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthValue {
  const v = useContext(AuthContext)
  if (!v) throw new Error("useAuth must be used inside <AuthProvider>")
  return v
}
