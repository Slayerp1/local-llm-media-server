import { act, renderHook, waitFor } from "@testing-library/react"
import { usePolling } from "./use-polling"

describe("usePolling", () => {
  afterEach(() => vi.useRealTimers())

  it("fetches immediately and exposes the data", async () => {
    const { result } = renderHook(() => usePolling(async () => 42, 1000))
    expect(result.current.loading).toBe(true)
    await waitFor(() => expect(result.current.data).toBe(42))
    expect(result.current.loading).toBe(false)
  })

  it("keeps polling on the interval and stops on unmount", async () => {
    vi.useFakeTimers()
    const fn = vi.fn(async () => 1)
    const { unmount } = renderHook(() => usePolling(fn, 1000))
    await act(async () => { await vi.advanceTimersByTimeAsync(3000) })
    expect(fn).toHaveBeenCalledTimes(4)          // now + 3 ticks
    unmount()
    await act(async () => { await vi.advanceTimersByTimeAsync(5000) })
    expect(fn).toHaveBeenCalledTimes(4)
  })

  it("records an error and clears it after a later success", async () => {
    const fn = vi.fn().mockRejectedValueOnce(new Error("down")).mockResolvedValue("ok")
    const { result } = renderHook(() => usePolling(fn, 60_000))
    await waitFor(() => expect(result.current.error?.message).toBe("down"))
    await act(async () => { await result.current.refresh() })
    expect(result.current.error).toBeUndefined()
    expect(result.current.data).toBe("ok")
  })

  it("does not poll while disabled", async () => {
    const fn = vi.fn(async () => 1)
    renderHook(() => usePolling(fn, 1000, false))
    await new Promise((r) => setTimeout(r, 20))
    expect(fn).not.toHaveBeenCalled()
  })

  it("refetches at once when deps change", async () => {
    const fn = vi.fn(async () => 1)
    const { rerender } = renderHook(({ d }) => usePolling(fn, 60_000, true, [d]), { initialProps: { d: "a" } })
    await waitFor(() => expect(fn).toHaveBeenCalledTimes(1))
    rerender({ d: "b" })
    await waitFor(() => expect(fn).toHaveBeenCalledTimes(2))
  })
})
