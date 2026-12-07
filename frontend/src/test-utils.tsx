import type { ServerStatus } from "@/api/types"

/** A fully populated status object for component tests; override only what a test cares about. */
export function makeStatus(over: Partial<ServerStatus> = {}): ServerStatus {
  const gpu = { index: 0, name: "RTX 3060", mem_used_mb: 3000, mem_total_mb: 12000, util_percent: 42, temp_c: 61 }
  return {
    address: "http://192.168.1.5:8780",
    uptime_s: 2 * 86400 + 3 * 3600 + 5 * 60,
    busy: false,
    stats: { transcriptions: 7, images: 3, errors: 1 },
    whisper: { model: "large-v3", loaded: true, device: "cuda", compute: "float16", unload_in_s: 300, idle_timeout_s: 600 },
    comfyui: { running: true, port: 8189, last_model: "flux1-dev.safetensors", unload_in_s: 120, idle_timeout_s: 600 },
    image_models: ["flux", "juggernaut"],
    gpu,
    gpus: [gpu],
    system: { cpu: { name: "AMD Ryzen 7 5700G", threads: 16, util_percent: 7, load_1m: 0.5 }, ram: { used_mb: 4000, total_mb: 32000 } },
    ...over,
  }
}
