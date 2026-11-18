"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import Lenis from "lenis"

/** Buttery inertial scrolling for the storefront (disabled in admin and for reduced motion). */
export function SmoothScroll() {
  const pathname = usePathname()
  const isAdmin = pathname?.startsWith("/admin")

  useEffect(() => {
    if (isAdmin) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      // Let dialogs, sheets and scrollable panels scroll natively
      prevent: (node: HTMLElement) =>
        !!node.closest?.("[role='dialog'], [data-lenis-prevent], [data-radix-scroll-area-viewport]"),
    })

    let raf = 0
    const loop = (t: number) => {
      lenis.raf(t)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    // Pause while a Radix dialog/sheet locks body scroll
    const mo = new MutationObserver(() => {
      if (document.body.hasAttribute("data-scroll-locked")) lenis.stop()
      else lenis.start()
    })
    mo.observe(document.body, { attributes: true, attributeFilter: ["data-scroll-locked", "style"] })

    return () => {
      cancelAnimationFrame(raf)
      mo.disconnect()
      lenis.destroy()
    }
  }, [isAdmin])

  // Jump to top on route change
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}
