import { useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/context/auth-context"

export function LoginScreen() {
  const { signIn, error } = useAuth()
  const [key, setKey] = useState("")

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (key.trim()) void signIn(key.trim())
  }

  return (
    <div className="mx-auto mt-24 max-w-sm px-4">
      <Card>
        <CardHeader>
          <CardTitle>API key</CardTitle>
          <CardDescription>
            This server requires an API key (MEDIA_API_KEY). It is stored only in this browser tab.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="grid gap-3">
            <Input type="password" placeholder="sk-media-..." autoComplete="off" value={key}
                   onChange={(e) => setKey(e.target.value)} />
            <Button type="submit">Sign in</Button>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
