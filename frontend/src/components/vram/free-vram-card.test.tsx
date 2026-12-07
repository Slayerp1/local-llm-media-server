import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { toast } from "sonner"
import { FreeVramCard } from "./free-vram-card"

const unload = vi.fn()
const refresh = vi.fn(async () => {})
let status: unknown

vi.mock("@/context/auth-context", () => ({ useAuth: () => ({ client: { unload } }) }))
vi.mock("@/context/status-context", () => ({ useStatus: () => ({ status, refresh }) }))
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

beforeEach(() => {
  vi.clearAllMocks()
  status = {
    busy: false,
    whisper: { loaded: true, unload_in_s: 120, idle_timeout_s: 600 },
    comfyui: { running: false, unload_in_s: null, idle_timeout_s: 900 },
  }
})

describe("FreeVramCard", () => {
  it("explains the auto-unload timeouts, in minutes", () => {
    render(<FreeVramCard />)
    expect(screen.getByText(/Auto-unload after 10 min idle \(Whisper\), 15 min \(ComfyUI\)/)).toBeTruthy()
    expect(screen.getByText(/Manual unload is refused while a request runs/)).toBeTruthy()
  })

  it("still shows the refusal note before status has loaded", () => {
    status = undefined
    render(<FreeVramCard />)
    expect(screen.getByText(/Manual unload is refused/)).toBeTruthy()
    expect(screen.queryByText(/Auto-unload after/)).toBeNull()
  })

  it("shows the countdown only on the loaded model's button", () => {
    render(<FreeVramCard />)
    expect(screen.getByRole("button", { name: /Unload Whisper/ }).textContent).toContain("auto in 2:00")
    expect(screen.getByRole("button", { name: /Stop ComfyUI/ }).textContent).not.toContain("auto in")
  })

  it("calls unload with the right target, then toasts and refreshes", async () => {
    unload.mockResolvedValue({ unloaded: ["whisper"] })
    render(<FreeVramCard />)
    await userEvent.click(screen.getByRole("button", { name: /Unload Whisper/ }))
    await waitFor(() => expect(refresh).toHaveBeenCalled())
    expect(unload).toHaveBeenCalledWith("whisper")
    expect(toast.success).toHaveBeenCalledWith("Unloaded: whisper")
  })

  it("reports 'nothing to unload' and server errors", async () => {
    unload.mockResolvedValueOnce({ unloaded: [] }).mockRejectedValueOnce(new Error("a request is being processed"))
    render(<FreeVramCard />)
    await userEvent.click(screen.getByRole("button", { name: /Free ComfyUI models/ }))
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith("Nothing to unload."))
    await userEvent.click(screen.getByRole("button", { name: /Stop ComfyUI/ }))
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("a request is being processed"))
    expect(unload).toHaveBeenNthCalledWith(2, "comfyui_stop")
  })
})
