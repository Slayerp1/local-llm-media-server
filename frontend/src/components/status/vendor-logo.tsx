import amdLogo from "@/assets/amd.svg"
import intelLogo from "@/assets/intel.svg"
import nvidiaLogo from "@/assets/nvidia.svg"

export type GpuVendor = "nvidia" | "amd" | "intel" | "apple"

export function detectVendor(name: string): GpuVendor | null {
  const n = name.toLowerCase()
  if (/nvidia|geforce|rtx|gtx|quadro|tesla/.test(n)) return "nvidia"
  if (/amd|radeon|\brx\s?\d|instinct/.test(n)) return "amd"
  if (/intel|arc\b|iris|uhd/.test(n)) return "intel"
  if (/apple|\bm[1-9]\b/.test(n)) return "apple"
  return null
}

const BADGES: Record<GpuVendor, { bg: string; fg: string; label: string; text: string }> = {
  nvidia: { bg: "#111", fg: "#000", label: "NVIDIA", text: "N" },
  amd: { bg: "#ed1c24", fg: "#fff", label: "AMD Radeon", text: "A" },
  intel: { bg: "#0071c5", fg: "#fff", label: "Intel", text: "i" },
  apple: { bg: "#555", fg: "#fff", label: "Apple", text: "" },
}

const IMAGE_LOGOS: Partial<Record<GpuVendor, { src: string; className: string }>> = {
  nvidia: { src: nvidiaLogo, className: "size-5 shrink-0" },
  amd: { src: amdLogo, className: "h-5 w-auto shrink-0" },
  intel: { src: intelLogo, className: "h-5 w-auto shrink-0" },
}

/** Small brand-colored mark for the GPU vendor; renders nothing for unknown vendors. */
export function VendorLogo({ name, className }: { name: string; className?: string }) {
  const vendor = detectVendor(name)
  if (!vendor) return null
  const b = BADGES[vendor]
  const image = IMAGE_LOGOS[vendor]
  if (image) {
    return (
      <img
        src={image.src}
        alt={b.label}
        title={b.label}
        data-vendor={vendor}
        className={className ?? image.className}
      />
    )
  }
  return (
    <svg
      role="img"
      aria-label={b.label}
      data-vendor={vendor}
      viewBox="0 0 24 24"
      className={className ?? "size-5 shrink-0"}
    >
      <title>{b.label}</title>
      <rect width="24" height="24" rx="5" fill={b.bg} />
      {vendor === "apple" && <circle cx="12" cy="13" r="6" fill={b.fg} />}
    </svg>
  )
}
