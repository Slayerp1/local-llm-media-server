import { render, screen } from "@testing-library/react"
import { makeStatus } from "@/test-utils"
import { CountersCard } from "./counters-card"
import { GpuCard } from "./gpu-card"
import { ModelsCard } from "./models-card"
import { StateBadge } from "./state-badge"
import { StatusCards } from "./status-cards"

let status: ReturnType<typeof makeStatus> | undefined
vi.mock("@/context/status-context", () => ({ useStatus: () => ({ status, refresh: vi.fn() }) }))

beforeEach(() => { status = makeStatus() })

describe("GpuCard", () => {
  it("shows name, memory, load and temperature", () => {
    render(<GpuCard />)
    expect(screen.getByText("RTX 3060")).toBeTruthy()
    expect(screen.getByText("3000 / 12000 MB")).toBeTruthy()
    expect(screen.getByText("42 % · 61 °C")).toBeTruthy()
  })

  it("says so when there is no GPU or no status yet", () => {
    status = makeStatus({ gpu: null })
    const { unmount } = render(<GpuCard />)
    expect(screen.getByText("No GPU detected")).toBeTruthy()
    expect(screen.getAllByText("-")).toHaveLength(2)
    unmount()
    status = undefined
    render(<GpuCard />)
    expect(screen.getByText("No GPU detected")).toBeTruthy()
  })
})

describe("ModelsCard", () => {
  it("shows model state, port, last model without its file extension and the image models", () => {
    render(<ModelsCard />)
    expect(screen.getByText("loaded")).toBeTruthy()
    expect(screen.getByText("running")).toBeTruthy()
    expect(screen.getByText(/large-v3 \(cuda\)/)).toBeTruthy()
    expect(screen.getByText(/:8189/)).toBeTruthy()
    expect(screen.getByText("flux1-dev")).toBeTruthy()
    expect(screen.getByText("flux, juggernaut")).toBeTruthy()
  })

  it("strips .gguf too and shows stopped/unloaded states", () => {
    status = makeStatus({
      whisper: { ...makeStatus().whisper, loaded: false },
      comfyui: { ...makeStatus().comfyui, running: false, last_model: "flux-q4.gguf" },
    })
    render(<ModelsCard />)
    expect(screen.getByText("unloaded")).toBeTruthy()
    expect(screen.getByText("stopped")).toBeTruthy()
    expect(screen.getByText("flux-q4")).toBeTruthy()
  })

  it("falls back to dashes while status is loading", () => {
    status = undefined
    render(<ModelsCard />)
    expect(screen.getAllByText("-")).toHaveLength(2)
  })
})

describe("CountersCard", () => {
  it("shows the counters", () => {
    render(<CountersCard />)
    const row = (label: string) => screen.getByText(label).parentElement!.textContent
    expect([row("Transcriptions"), row("Images"), row("Errors")]).toEqual(["Transcriptions7", "Images3", "Errors1"])
  })

  it("defaults to zero without status", () => {
    status = undefined
    render(<CountersCard />)
    expect(screen.getAllByText("0")).toHaveLength(3)
  })
})

describe("StateBadge", () => {
  it("is green when on and muted when off", () => {
    const { rerender } = render(<StateBadge on onLabel="up" offLabel="down" />)
    expect(screen.getByText("up").className).toContain("text-green-600")
    rerender(<StateBadge on={false} onLabel="up" offLabel="down" />)
    expect(screen.getByText("down").className).toContain("text-muted-foreground")
    rerender(<StateBadge on={undefined} onLabel="up" offLabel="down" />)
    expect(screen.getByText("down")).toBeTruthy()
  })
})

describe("StatusCards", () => {
  it("renders the three cards", () => {
    render(<StatusCards />)
    for (const title of ["GPU", "Models", "Counters"]) expect(screen.getByText(title)).toBeTruthy()
  })
})
