// Minimal service worker: makes the dashboard installable and keeps the app shell available offline.
// API responses (/status, /logs, /v1, /unload, /health) are live data and are never cached.
const CACHE = "llms-shell-v1"
const SHELL = ["/", "/logo.svg", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png"]

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()))
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener("fetch", (event) => {
  const req = event.request
  const url = new URL(req.url)
  if (req.method !== "GET" || url.origin !== self.location.origin) return
  const isShell = req.mode === "navigate" || url.pathname.startsWith("/assets/") || SHELL.includes(url.pathname)
  if (!isShell) return // API and everything else goes straight to the network

  // Network first so a rebuilt dashboard shows up immediately; the cache is only the offline fallback.
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put(req.mode === "navigate" ? "/" : req, copy))
        }
        return res
      })
      .catch(() => caches.match(req.mode === "navigate" ? "/" : req).then((hit) => hit ?? Response.error())),
  )
})
