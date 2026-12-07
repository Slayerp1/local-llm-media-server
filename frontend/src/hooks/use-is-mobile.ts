import { useSyncExternalStore } from "react"

/** Matches Tailwind's `md` breakpoint: below it the dashboard uses the phone layout. */
export const MOBILE_QUERY = "(max-width: 767px)"

const subscribe = (cb: () => void) => {
  const mq = matchMedia(MOBILE_QUERY)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}

export const isMobileNow = () => matchMedia(MOBILE_QUERY).matches

export function useIsMobile(): boolean {
  return useSyncExternalStore(subscribe, isMobileNow, () => false)
}
