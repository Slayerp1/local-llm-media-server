import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { makeStatus } from "@/test-utils"
import { AddressLink } from "./address-link"
import { AppHeader } from "./app-header"
import { AppShell } from "./app-shell"
import { LoginScreen } from "./login-screen"
import { MainTabs } from "./main-tabs"
import { UiProvider } from "@/context/ui-context"

let status: ReturnType<typeof makeStatus> | undefined
const signIn = vi.fn(async (_key: string) => {})
let authError = ""
vi.mock("@/context/status-context", () => ({ useStatus: () => ({ status, refresh: vi.fn() }) }))
vi.mock("@/context/auth-context", () => ({ useAuth: () => ({ signIn, error: authError }) }))

beforeEach(() => { status = makeStatus(); authError = ""; signIn.mockClear(); sessionStorage.clear() })

describe("AppHeader", () => {
  it("shows the name, idle badge, address and uptime", () => {
    render(<AppHeader />)
    expect(screen.getByRole("heading").getAttribute("aria-label")).toBe("local-llm-media-server")
    expect(screen.getByText("LLMS")).toBeTruthy()
    expect(screen.getByText("idle").className).toContain("text-green-600")
    expect(screen.getByText("http://192.168.1.5:8780")).toBeTruthy()
    expect(screen.getByText("up 2d 3h 5m")).toBeTruthy()
  })

  it("shows busy in amber", () => {
    status = makeStatus({ busy: true })
    render(<AppHeader />)
    expect(screen.getByText("busy").className).toContain("text-amber-600")
  })

  it("renders without status (no address, no uptime)", () => {
    status = undefined
    render(<AppHeader />)
    expect(screen.getByText("idle")).toBeTruthy()
    expect(screen.queryByTitle("Click to copy")).toBeNull()
  })
})

describe("AddressLink", () => {
  it("copies the address and confirms", async () => {
    const user = userEvent.setup()
    render(<AddressLink address="http://host:8780" />)
    await user.click(screen.getByRole("button"))
    expect(await navigator.clipboard.readText()).toBe("http://host:8780")
    expect(screen.getByText("copied")).toBeTruthy()
  })
})

describe("AppShell", () => {
  it("renders every slot", () => {
    render(<AppShell header={<i>H</i>} summary={<i>S</i>} actions={<i>A</i>} menu={<i>M</i>}><i>content</i></AppShell>)
    for (const t of ["H", "S", "A", "M", "content"]) expect(screen.getByText(t)).toBeTruthy()
  })
})

describe("LoginScreen", () => {
  it("submits the trimmed key", async () => {
    const user = userEvent.setup()
    render(<LoginScreen />)
    await user.type(screen.getByPlaceholderText("sk-media-..."), "  secret  ")
    await user.click(screen.getByRole("button", { name: "Sign in" }))
    expect(signIn).toHaveBeenCalledWith("secret")
  })

  it("ignores an empty key and shows the auth error", async () => {
    authError = "Invalid API key"
    const user = userEvent.setup()
    render(<LoginScreen />)
    await user.type(screen.getByPlaceholderText("sk-media-..."), "   ")
    await user.click(screen.getByRole("button", { name: "Sign in" }))
    expect(signIn).not.toHaveBeenCalled()
    expect(screen.getByText("Invalid API key")).toBeTruthy()
  })
})

describe("MainTabs", () => {
  it("switches tab and remembers it in sessionStorage", async () => {
    const user = userEvent.setup()
    render(<UiProvider><MainTabs /></UiProvider>)
    expect(screen.getByRole("tab", { name: "History" }).getAttribute("aria-selected")).toBe("true")
    await user.click(screen.getByRole("tab", { name: "Logs" }))
    await waitFor(() => expect(sessionStorage.getItem("media_tab")).toBe("logs"))
    expect(screen.getByRole("tab", { name: "Logs" }).getAttribute("aria-selected")).toBe("true")
  })
})
