"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

/**
 * Scroll housekeeping for the storefront.
 *
 * Scrolling itself is left to the browser on purpose: native scrolling runs on the
 * compositor thread, so it stays smooth even while React or framer-motion is busy.
 * (A JS smooth-scroll library such as Lenis moves the page from the main thread and
 * adds input delay, which made the site feel laggy.)
 */
export function SmoothScroll() {
  const pathname = usePathname()

  // Jump to top on route change
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}
