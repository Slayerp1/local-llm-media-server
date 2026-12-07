import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/context/auth-context"

export function OpenImageButton({ name }: { name: string }) {
  const { client } = useAuth()
  const [missing, setMissing] = useState(false)
  const open = async () => {
    try {
      window.open(await client.imageBlobUrl(name), "_blank")
    } catch {
      setMissing(true)
    }
  }
  return <Button size="xs" variant="outline" disabled={missing} onClick={open}>{missing ? "Missing" : "Open"}</Button>
}
