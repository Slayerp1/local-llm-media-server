import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { AuthProvider, useAuth } from "./auth-context"

const reply = (status: number, body: unknown = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })

function Probe() {
  const { phase, error, signIn, signOut } = useAuth()
  return (
    <div>
      <span data-testid="phase">{phase}</span>
      <span data-testid="error">{error}</span>
      <button onClick={() => signIn("good")}>sign in</button>
      <button onClick={() => signIn("bad")}>sign in bad</button>
      <button onClick={signOut}>sign out</button>
    </div>
  )
}

const phase = () => screen.getByTestId("phase").textContent
let fetchMock: ReturnType<typeof vi.fn>

beforeEach(() => {
  sessionStorage.clear()
  fetchMock = vi.fn()
  vi.stubGlobal("fetch", fetchMock)
})
afterEach(() => vi.unstubAllGlobals())

const renderAuth = () => render(<AuthProvider><Probe /></AuthProvider>)
const authHeader = (call: number) => (fetchMock.mock.calls[call][1].headers as Headers).get("Authorization")

describe("AuthProvider", () => {
  it("goes straight to ready when the server has no auth", async () => {
    fetchMock.mockResolvedValue(reply(200))
    renderAuth()
    expect(phase()).toBe("checking")
    await waitFor(() => expect(phase()).toBe("ready"))
  })

  it("asks for a key when the server answers 401", async () => {
    fetchMock.mockResolvedValue(reply(401))
    renderAuth()
    await waitFor(() => expect(phase()).toBe("login"))
  })

  it("shows network errors on the login screen", async () => {
    fetchMock.mockRejectedValue(new Error("Failed to fetch"))
    renderAuth()
    await waitFor(() => expect(phase()).toBe("login"))
    expect(screen.getByTestId("error").textContent).toBe("Failed to fetch")
  })

  it("a valid key is stored in sessionStorage and used afterwards", async () => {
    fetchMock.mockImplementation(async (_p, init) =>
      (init.headers as Headers).get("Authorization") === "Bearer good" ? reply(200) : reply(401))
    renderAuth()
    await waitFor(() => expect(phase()).toBe("login"))
    await userEvent.click(screen.getByText("sign in"))
    await waitFor(() => expect(phase()).toBe("ready"))
    expect(sessionStorage.getItem("media_key")).toBe("good")
  })

  it("a wrong key is rejected and not stored", async () => {
    fetchMock.mockResolvedValue(reply(401))
    renderAuth()
    await waitFor(() => expect(phase()).toBe("login"))
    await userEvent.click(screen.getByText("sign in bad"))
    await waitFor(() => expect(screen.getByTestId("error").textContent).toBe("Invalid API key"))
    expect(phase()).toBe("login")
    expect(sessionStorage.getItem("media_key")).toBeNull()
  })

  it("reuses a stored key on load and signs out cleanly", async () => {
    sessionStorage.setItem("media_key", "good")
    fetchMock.mockImplementation(async (_p, init) =>      // an auth-protected server
      (init.headers as Headers).get("Authorization") === "Bearer good" ? reply(200) : reply(401))
    renderAuth()
    await waitFor(() => expect(phase()).toBe("ready"))
    expect(authHeader(0)).toBe("Bearer good")
    await userEvent.click(screen.getByText("sign out"))
    expect(phase()).toBe("login")
    expect(sessionStorage.getItem("media_key")).toBeNull()
  })

  it("useAuth outside the provider throws a clear error", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<Probe />)).toThrow("useAuth must be used inside <AuthProvider>")
    spy.mockRestore()
  })
})
