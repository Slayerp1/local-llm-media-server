import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useUi, type MainTab } from "@/context/ui-context"

export function MainTabs() {
  const { mainTab, setMainTab } = useUi()
  return (
    <Tabs value={mainTab} onValueChange={(v) => setMainTab(v as MainTab)}>
      <TabsList className="mb-2">
        <TabsTrigger value="history">History</TabsTrigger>
        <TabsTrigger value="logs">Logs</TabsTrigger>
      </TabsList>
    </Tabs>
  )
}
