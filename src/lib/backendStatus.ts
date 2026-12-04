// Is the loldata backend reachable at all?
//
// ⚠️ Exists because the box went away (2026-10-06) and the site kept running
// as a static shell. Every page that needs data failed in its own way, and the
// worst one — the summoner page — told visitors their own name did not exist
// ("maybe you misspelled the name or tag?"). Pages now ask this module before
// blaming the input, and the layout shows one quiet notice instead.
//
// One probe of GET /api/status (cheap, cached server-side), shared by every
// caller: concurrent calls share the in-flight request, and the answer is
// cached — long while the backend is up, short while it is down so that the
// notice goes away on its own once the servers return.

import { useEffect, useState } from "react"
import { API_BASE_URL } from "@/config"

const TTL_UP_MS = 5 * 60_000
const TTL_DOWN_MS = 20_000
const PROBE_TIMEOUT_MS = 5_000

let last: { up: boolean; at: number } | null = null
let inflight: Promise<boolean> | null = null
const listeners = new Set<(up: boolean) => void>()

export function isBackendUp(force = false): Promise<boolean> {
  if (!force && last && Date.now() - last.at < (last.up ? TTL_UP_MS : TTL_DOWN_MS)) {
    return Promise.resolve(last.up)
  }
  if (inflight) return inflight

  inflight = (async () => {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), PROBE_TIMEOUT_MS)
    try {
      const res = await fetch(`${API_BASE_URL}/api/status`, { signal: ctrl.signal, cache: "no-store" })
      // A 4xx still proves something answered; only 5xx (and Cloudflare's 52x
      // for a dead origin) mean the servers are gone. A dead origin usually
      // never gets this far: its error page carries no CORS header, so fetch
      // rejects and we land in the catch.
      return res.status < 500
    } catch {
      return false
    } finally {
      clearTimeout(timer)
    }
  })().then((up) => {
    last = { up, at: Date.now() }
    inflight = null
    listeners.forEach((l) => l(up))
    return up
  })

  return inflight
}

/** `null` until the first answer, then true/false. Re-probes every 30s while down. */
export function useBackendUp(): boolean | null {
  const [up, setUp] = useState<boolean | null>(last ? last.up : null)

  useEffect(() => {
    let alive = true
    const onChange = (v: boolean) => { if (alive) setUp(v) }
    listeners.add(onChange)
    isBackendUp().then(onChange)
    return () => {
      alive = false
      listeners.delete(onChange)
    }
  }, [])

  useEffect(() => {
    if (up !== false) return
    const id = window.setInterval(() => { isBackendUp(true) }, 30_000)
    return () => window.clearInterval(id)
  }, [up])

  return up
}
