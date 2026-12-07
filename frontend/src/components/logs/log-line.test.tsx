import { render, screen } from "@testing-library/react"
import { LogLine } from "./log-line"

const cls = (line: string) => { const { unmount } = render(<LogLine line={line} />); const c = screen.getByText(line).className; unmount(); return c }

describe("LogLine", () => {
  it("colours errors red", () => {
    for (const l of ["ERROR something", "Traceback (most recent call last)", "an exception happened", "generation failed"])
      expect(cls(l)).toContain("text-red-400")
  })

  it("colours successes green", () => {
    expect(cls("POST /v1/x 200")).toContain("text-green-400")
    expect(cls("startup OK")).toContain("text-green-400")
  })

  it("leaves other lines plain, and errors win over 200", () => {
    expect(cls("just a line")).toBe("")
    expect(cls("200 but failed")).toContain("text-red-400")
    expect(cls("status 2000")).toBe("")
  })
})
