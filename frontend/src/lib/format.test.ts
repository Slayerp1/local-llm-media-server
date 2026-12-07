import { formatUptime } from "./format"

describe("formatUptime", () => {
  it("shows hours and minutes without days", () => {
    expect(formatUptime(0)).toBe("up 0h 0m")
    expect(formatUptime(3 * 3600 + 25 * 60 + 59)).toBe("up 3h 25m")
  })

  it("adds days when there are any", () => {
    expect(formatUptime(2 * 86400 + 5 * 3600 + 60)).toBe("up 2d 5h 1m")
  })
})
