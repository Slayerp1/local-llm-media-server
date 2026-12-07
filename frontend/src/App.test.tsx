import { render, screen, waitFor } from "@testing-library/react"
import App from "./App"
import { makeStatus } from "./test-utils"

const json = (status: number, body: unknown = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })

let fetchMock: ReturnType<typeof vi.fn>
beforeEach(() => {
  sessionStorage.clear()
  fetchMock = vi.fn()
  vi.stubGlobal("fetch", fetchMock)
})
afterEach(() => vi.unstubAllGlobals())

describe("App", () => {
  it("renders nothing while it probes the server", () => {
    fetchMock.mockReturnValue(new Promise(() => {}))
    const { container } = render(<App />)
    expect(container.querySelector("h1")).toBeNull()
    expect(screen.queryByText("API key")).toBeNull()
  })

  it("asks for the API key when the server requires one", async () => {
    fetchMock.mockResolvedValue(json(401))
    render(<App />)
    expect(await screen.findByText("API key")).toBeTruthy()
  })

  it("shows the dashboard when the server is open", async () => {
    fetchMock.mockImplementation(async (path: string) => {
      if (path === "/status") return json(200, makeStatus())
      return json(200, { entries: [], lines: [] })
    })
    render(<App />)
    expect(await screen.findByRole("heading", { name: "local-llm-media-server" })).toBeTruthy()
    await waitFor(() => expect(screen.getByText("RTX 3060")).toBeTruthy())
    expect(screen.getByText("Free VRAM")).toBeTruthy()
    expect(screen.getByRole("tab", { name: "History" })).toBeTruthy()
  })
})
