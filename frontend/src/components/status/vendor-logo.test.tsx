import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { detectVendor, VendorLogo } from "./vendor-logo"

describe("detectVendor", () => {
  it.each([
    ["NVIDIA GeForce RTX 4090", "nvidia"],
    ["AMD Radeon RX 7900 XTX", "amd"],
    ["Intel Arc A770", "intel"],
    ["Something Else", null],
  ])("%s -> %s", (name, vendor) => {
    expect(detectVendor(name)).toBe(vendor)
  })
})

describe("VendorLogo", () => {
  it("renders a logo for a known vendor", () => {
    render(<VendorLogo name="NVIDIA GeForce RTX 3090" />)
    expect(screen.getByAltText("NVIDIA")).toBeTruthy()
  })
  it("renders nothing for an unknown vendor", () => {
    const { container } = render(<VendorLogo name="Mystery" />)
    expect(container.firstChild).toBeNull()
  })
})
