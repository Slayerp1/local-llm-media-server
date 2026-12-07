import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { LogPanel } from "./log-panel"

let lines: string[] = []
const refresh = vi.fn(async () => {})
const setLogName = vi.fn()
const setAutoRefresh = vi.fn()
let logName = "whisper"
const useLogTail = vi.fn((_n: number) => ({ data: lines, refresh }))
vi.mock("@/hooks/use-log-tail", () => ({ useLogTail: (n: number) => useLogTail(n) }))
vi.mock("@/context/ui-context", () => ({ useUi: () => ({ logName, setLogName, autoRefresh: true, setAutoRefresh }) }))

beforeEach(() => { vi.clearAllMocks(); lines = ["alpha ok", "BETA ERROR", "gamma"]; logName = "whisper" })

describe("LogPanel", () => {
  it("shows the log lines", () => {
    render(<LogPanel />)
    for (const l of lines) expect(screen.getByText(l)).toBeTruthy()
    expect(useLogTail).toHaveBeenCalledWith(200)
  })

  it("says when there are no lines", () => {
    lines = []
    render(<LogPanel />)
    expect(screen.getByText("(no log lines)")).toBeTruthy()
  })

  it("filters case-insensitively", async () => {
    render(<LogPanel />)
    await userEvent.type(screen.getByPlaceholderText("filter"), "beta")
    expect(screen.getByText("BETA ERROR")).toBeTruthy()
    expect(screen.queryByText("gamma")).toBeNull()
    await userEvent.clear(screen.getByPlaceholderText("filter"))
    await userEvent.type(screen.getByPlaceholderText("filter"), "zzz")
    expect(screen.getByText("(no log lines)")).toBeTruthy()
  })

  it("switches log and refreshes on demand", async () => {
    render(<LogPanel />)
    await userEvent.click(screen.getByRole("tab", { name: "comfyui" }))
    expect(setLogName).toHaveBeenCalledWith("comfyui")
    await userEvent.click(screen.getByRole("button", { name: "Refresh" }))
    expect(refresh).toHaveBeenCalled()
  })
})
