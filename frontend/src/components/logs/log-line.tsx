import { cn } from "@/lib/utils"

const ERR = /ERROR|Traceback|exception|failed/i
const OK = /\bOK\b|\b200\b/

export function LogLine({ line }: { line: string }) {
  const tone = ERR.test(line) ? "text-red-400" : OK.test(line) ? "text-green-400" : ""
  return <div className={cn(tone)}>{line}</div>
}
