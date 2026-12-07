import { Gauge, History, ScrollText } from "lucide-react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { effectiveTab, useUi, type MainTab } from "@/context/ui-context"
import { useIsMobile } from "@/hooks/use-is-mobile"

export function MainTabs() {
  const { mainTab, setMainTab } = useUi()
  const mobile = useIsMobile()
  return (
    <Tabs value={effectiveTab(mainTab, mobile)} onValueChange={(v) => setMainTab(v as MainTab)}>
      <TabsList className="mb-2">
        {mobile && <TabsTrigger value="status"><Gauge aria-hidden />Status</TabsTrigger>}
        <TabsTrigger value="history"><History aria-hidden />History</TabsTrigger>
        <TabsTrigger value="logs"><ScrollText aria-hidden />Logs</TabsTrigger>
      </TabsList>
    </Tabs>
  )
}
