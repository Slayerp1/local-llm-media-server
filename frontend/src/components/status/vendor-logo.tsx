import appleLogo from "@/assets/apple.svg"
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

const LABELS: Record<GpuVendor, string> = {
  nvidia: "NVIDIA",
  amd: "AMD Radeon",
  intel: "Intel",
  apple: "Apple",
}

const IMAGE_LOGOS: Record<GpuVendor, { src: string; className: string }> = {
  nvidia: { src: nvidiaLogo, className: "size-5 shrink-0" },
  amd: { src: amdLogo, className: "h-5 w-auto shrink-0" },
  intel: { src: intelLogo, className: "h-5 w-auto shrink-0" },
  apple: { src: appleLogo, className: "size-5 shrink-0" },
}

/** Small brand-colored mark for the GPU vendor; renders nothing for unknown vendors. */
export function VendorLogo({ name, className }: { name: string; className?: string }) {
  const vendor = detectVendor(name)
  if (!vendor) return null
  const image = IMAGE_LOGOS[vendor]
  return (
    <img
      src={image.src}
      alt={LABELS[vendor]}
      title={LABELS[vendor]}
      data-vendor={vendor}
      className={className ?? image.className}
    />
  )
}
