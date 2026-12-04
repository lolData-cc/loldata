// One quiet notice, site-wide, while the backend cannot be reached.
//
// Fixed to the bottom of the viewport so it never moves a layout (the
// champion pages slide their hero under a floating navbar; an in-flow bar
// would break that). Dismissible for the session; disappears by itself the
// moment the servers answer again (useBackendUp re-probes every 30s).

import { useState } from "react"
import { X } from "lucide-react"
import { useBackendUp } from "@/lib/backendStatus"

const DISMISS_KEY = "ld:offline-banner-dismissed"

function wasDismissed(): boolean {
  try {
    return sessionStorage.getItem(DISMISS_KEY) === "1"
  } catch {
    return false
  }
}

export function BackendOfflineBanner() {
  const up = useBackendUp()
  const [dismissed, setDismissed] = useState(wasDismissed)

  if (up !== false || dismissed) return null

  const dismiss = () => {
    setDismissed(true)
    try {
      sessionStorage.setItem(DISMISS_KEY, "1")
    } catch {
      /* storage blocked: it simply comes back on the next page load */
    }
  }

  return (
    <div
      role="status"
      className="fixed bottom-4 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-[640px] -translate-x-1/2 items-start gap-3 rounded-md bg-[#071012]/90 px-4 py-3 font-jetbrains backdrop-blur-md shadow-[0_18px_50px_-20px_rgba(0,0,0,0.9),inset_0_0_0_1px_rgba(255,182,21,0.22)]"
    >
      <span aria-hidden className="mt-[5px] h-1.5 w-1.5 shrink-0 rotate-45 bg-citrine shadow-[0_0_8px_rgba(255,182,21,0.6)]" />
      <p className="min-w-0 flex-1 text-[11.5px] leading-relaxed text-flash/70">
        <span className="font-semibold uppercase tracking-[0.14em] text-citrine/90">Servers offline</span>
        <span className="text-flash/30"> — </span>
        Profiles, builds, rankings and sign-in are paused for now. Champion pages still work.
      </p>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Hide this notice"
        className="grid h-5 w-5 shrink-0 place-items-center rounded-[2px] text-flash/35 transition-colors hover:bg-flash/5 hover:text-flash/70 cursor-clicker"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
