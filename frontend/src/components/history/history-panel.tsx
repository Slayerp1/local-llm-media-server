import { FileAudio, Image } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useUi, type HistoryTab } from "@/context/ui-context"
import { ImagesTable } from "./images-table"
import { TranscriptionsTable } from "./transcriptions-table"

export function HistoryPanel() {
  const { historyTab, setHistoryTab } = useUi()
  return (
    <Tabs value={historyTab} onValueChange={(v) => setHistoryTab(v as HistoryTab)}>
      <TabsList className="mb-2">
        <TabsTrigger value="transcriptions"><FileAudio aria-hidden />transcriptions</TabsTrigger>
        <TabsTrigger value="images"><Image aria-hidden />images</TabsTrigger>
      </TabsList>
      <TabsContent value="transcriptions"><TranscriptionsTable /></TabsContent>
      <TabsContent value="images"><ImagesTable /></TabsContent>
    </Tabs>
  )
}
