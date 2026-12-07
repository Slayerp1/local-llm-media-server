import nvidiaLogo from "@/assets/nvidia.png"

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

/** Small brand-colored mark for the GPU vendor; renders nothing for unknown vendors. */
export function VendorLogo({ name, className }: { name: string; className?: string }) {
  const vendor = detectVendor(name)
  if (!vendor) return null
  const b = BADGES[vendor]
  if (vendor === "nvidia") {
    return (
      <img
        src={nvidiaLogo}
        alt={b.label}
        title={b.label}
        data-vendor={vendor}
        className={className ?? "size-5 shrink-0 rounded-[5px]"}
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
      {vendor === "amd" && <path d="M5 19 12 5l7 14h-3.5L12 12l-3.5 7z" fill={b.fg} />}
      {vendor === "intel" && (
        <text x="12" y="17" textAnchor="middle" fontSize="14" fontWeight="700" fontFamily="sans-serif" fill={b.fg}>
          {b.text}
        </text>
      )}
      {vendor === "apple" && <circle cx="12" cy="13" r="6" fill={b.fg} />}
    </svg>
  )
}
