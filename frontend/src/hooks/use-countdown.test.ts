import { act, renderHook } from "@testing-library/react"
import { formatCountdown, useCountdown } from "./use-countdown"

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe("formatCountdown", () => {
  it("formats as m:ss", () => {
    expect([0, 5, 60, 587, 600].map(formatCountdown)).toEqual(["0:00", "0:05", "1:00", "9:47", "10:00"])
  })
})

describe("useCountdown", () => {
  it("is null without a value", () => {
    expect(renderHook(() => useCountdown(null)).result.current).toBeNull()
    expect(renderHook(() => useCountdown(undefined)).result.current).toBeNull()
  })

  it("ticks down every second and stops at zero", () => {
    const { result } = renderHook(() => useCountdown(3))
    expect(result.current).toBe(3)
    act(() => { vi.advanceTimersByTime(1000) })
    expect(result.current).toBe(2)
    act(() => { vi.advanceTimersByTime(10_000) })
    expect(result.current).toBe(0)
  })

  it("re-syncs when polling delivers a new value", () => {
    const { result, rerender } = renderHook(({ s }) => useCountdown(s), { initialProps: { s: 100 as number | null } })
    act(() => { vi.advanceTimersByTime(5000) })
    expect(result.current).toBe(95)
    rerender({ s: 300 })
    expect(result.current).toBe(300)
    rerender({ s: null })
    expect(result.current).toBeNull()
  })
})
