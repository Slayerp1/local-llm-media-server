import { History, ScrollText } from "lucide-react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useUi, type MainTab } from "@/context/ui-context"

export function MainTabs() {
  const { mainTab, setMainTab } = useUi()
  return (
    <Tabs value={mainTab} onValueChange={(v) => setMainTab(v as MainTab)}>
      <TabsList className="mb-2">
        <TabsTrigger value="history"><History aria-hidden />History</TabsTrigger>
        <TabsTrigger value="logs"><ScrollText aria-hidden />Logs</TabsTrigger>
      </TabsList>
    </Tabs>
  )
}
