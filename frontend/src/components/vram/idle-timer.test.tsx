import { render, screen } from "@testing-library/react"
import { IdleTimer } from "./idle-timer"

describe("IdleTimer", () => {
  it("renders nothing when the model is not loaded", () => {
    const { container } = render(<IdleTimer active={false} seconds={300} busy={false} />)
    expect(container.innerHTML).toBe("")
  })

  it("renders nothing without a countdown value", () => {
    const { container } = render(<IdleTimer active seconds={null} busy={false} />)
    expect(container.innerHTML).toBe("")
  })

  it("shows the time left as m:ss", () => {
    render(<IdleTimer active seconds={587} busy={false} />)
    expect(screen.getByText("auto in 9:47")).toBeTruthy()
  })

  it("turns amber in the last minute", () => {
    render(<IdleTimer active seconds={45} busy={false} />)
    expect(screen.getByText("auto in 0:45").className).toContain("text-amber-600")
  })

  it("says 'in use' while a request is running", () => {
    render(<IdleTimer active seconds={300} busy />)
    expect(screen.getByText("in use")).toBeTruthy()
    expect(screen.queryByText(/auto in/)).toBeNull()
  })
})
