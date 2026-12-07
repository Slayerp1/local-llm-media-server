import { AppHeader } from "@/components/layout/app-header"
import { AppShell } from "@/components/layout/app-shell"
import { LoginScreen } from "@/components/layout/login-screen"
import { MainTabs } from "@/components/layout/main-tabs"
import { StatusCards } from "@/components/status/status-cards"
import { FreeVramCard } from "@/components/vram/free-vram-card"
import { HistoryPanel } from "@/components/history/history-panel"
import { LogPanel } from "@/components/logs/log-panel"
import { Card, CardContent } from "@/components/ui/card"
import { Toaster } from "@/components/ui/sonner"
import { AuthProvider, useAuth } from "@/context/auth-context"
import { StatusProvider } from "@/context/status-context"
import { UiProvider, useUi } from "@/context/ui-context"

function Dashboard() {
  const { mainTab } = useUi()
  return (
    <AppShell header={<AppHeader />} summary={<StatusCards />} actions={<FreeVramCard />} menu={<MainTabs />}>
      <Card size="sm"><CardContent>{mainTab === "history" ? <HistoryPanel /> : <LogPanel />}</CardContent></Card>
    </AppShell>
  )
}

function Gate() {
  const { phase } = useAuth()
  if (phase === "checking") return null
  if (phase === "login") return <LoginScreen />
  return (
    <StatusProvider>
      <UiProvider>
        <Dashboard />
      </UiProvider>
    </StatusProvider>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Gate />
      <Toaster />
    </AuthProvider>
  )
}
