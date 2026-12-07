import { useState } from "react"

/** Network address of the server; click to copy. */
export function AddressLink({ address }: { address: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }
  return (
    <button type="button" onClick={copy} title="Click to copy"
            className="rounded-md px-2 py-0.5 font-mono text-xs text-muted-foreground hover:bg-muted">
      {copied ? "copied" : address}
    </button>
  )
}
