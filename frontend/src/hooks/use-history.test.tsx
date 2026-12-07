import { renderHook, waitFor } from "@testing-library/react"
import { useImages, useTranscriptions } from "./use-history"
import { useLogTail } from "./use-log-tail"

const client = {
  transcriptions: vi.fn(async (_n: number) => [{ ts: 1 }]),
  images: vi.fn(async (_n: number) => [{ ts: 2 }]),
  logTail: vi.fn(async (_name: string, _n: number) => ["line"]),
}
let ui = { autoRefresh: true, logName: "server" }
vi.mock("@/context/auth-context", () => ({ useAuth: () => ({ client }) }))
vi.mock("@/context/ui-context", () => ({ useUi: () => ui }))

beforeEach(() => { vi.clearAllMocks(); ui = { autoRefresh: true, logName: "server" } })

describe("history and log hooks", () => {
  it("useTranscriptions asks the client for n entries", async () => {
    const { result } = renderHook(() => useTranscriptions(20))
    await waitFor(() => expect(result.current.data).toEqual([{ ts: 1 }]))
    expect(client.transcriptions).toHaveBeenCalledWith(20)
  })

  it("useImages asks the client for n entries", async () => {
    const { result } = renderHook(() => useImages(50))
    await waitFor(() => expect(result.current.data).toEqual([{ ts: 2 }]))
    expect(client.images).toHaveBeenCalledWith(50)
  })

  it("useLogTail reads the selected log", async () => {
    const { result } = renderHook(() => useLogTail(200))
    await waitFor(() => expect(result.current.data).toEqual(["line"]))
    expect(client.logTail).toHaveBeenCalledWith("server", 200)
  })

  it("stops fetching when auto-refresh is off", async () => {
    ui.autoRefresh = false
    renderHook(() => useTranscriptions(20))
    await new Promise((r) => setTimeout(r, 20))
    expect(client.transcriptions).not.toHaveBeenCalled()
  })
})
