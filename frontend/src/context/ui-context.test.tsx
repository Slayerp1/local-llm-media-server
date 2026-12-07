import { act, render, renderHook, screen } from "@testing-library/react"
import type { ReactNode } from "react"
import { UiProvider, useUi } from "./ui-context"

const wrapper = ({ children }: { children: ReactNode }) => <UiProvider>{children}</UiProvider>
beforeEach(() => sessionStorage.clear())

describe("UiProvider on a phone", () => {
  it("opens the status tab by default", () => {
    vi.spyOn(window, "matchMedia").mockImplementation((q: string) => ({ matches: true, media: q, addEventListener: () => {}, removeEventListener: () => {} }) as unknown as MediaQueryList)
    const { result } = renderHook(() => useUi(), { wrapper })
    expect(result.current.mainTab).toBe("status")
    vi.restoreAllMocks()
  })
})

describe("UiProvider", () => {
  it("has sensible defaults", () => {
    const { result } = renderHook(() => useUi(), { wrapper })
    expect([result.current.mainTab, result.current.historyTab, result.current.logName, result.current.autoRefresh])
      .toEqual(["history", "transcriptions", "whisper", true])
  })

  it("restores stored choices", () => {
    sessionStorage.setItem("media_tab", "logs")
    sessionStorage.setItem("media_hist", "images")
    sessionStorage.setItem("media_log", "comfyui")
    const { result } = renderHook(() => useUi(), { wrapper })
    expect([result.current.mainTab, result.current.historyTab, result.current.logName]).toEqual(["logs", "images", "comfyui"])
  })

  it("ignores stored values that are not allowed", () => {
    sessionStorage.setItem("media_tab", "hacked")
    sessionStorage.setItem("media_log", "../etc/passwd")
    const { result } = renderHook(() => useUi(), { wrapper })
    expect([result.current.mainTab, result.current.logName]).toEqual(["history", "whisper"])
  })

  it("persists changes, but keeps auto-refresh in memory only", () => {
    const { result } = renderHook(() => useUi(), { wrapper })
    act(() => { result.current.setLogName("server"); result.current.setAutoRefresh(false) })
    expect(result.current.logName).toBe("server")
    expect(sessionStorage.getItem("media_log")).toBe("server")
    expect(result.current.autoRefresh).toBe(false)
    expect(sessionStorage.length).toBe(1)
  })

  it("useUi outside the provider throws a clear error", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {})
    const Probe = () => { useUi(); return <span>x</span> }
    expect(() => render(<Probe />)).toThrow("useUi must be used inside <UiProvider>")
    spy.mockRestore()
    expect(screen.queryByText("x")).toBeNull()
  })
})
