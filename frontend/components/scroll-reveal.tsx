"use client"

import type { ReactNode } from "react"
import { motion, useReducedMotion } from "framer-motion"

interface ScrollRevealProps {
  children: ReactNode
  className?: string
  delay?: number
  direction?: "up" | "down" | "left" | "right" | "none"
}

const OFFSETS = {
  up: { x: 0, y: 40 },
  down: { x: 0, y: -40 },
  left: { x: 40, y: 0 },
  right: { x: -40, y: 0 },
  none: { x: 0, y: 0 },
} as const

/** Scroll-triggered reveal (fade + slide + de-blur). `delay` is in ms. */
export function ScrollReveal({ children, className = "", delay = 0, direction = "up" }: ScrollRevealProps) {
  const reduce = useReducedMotion()
  const o = OFFSETS[direction] ?? OFFSETS.up
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, x: o.x, y: o.y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, x: 0, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -40px 0px" }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: Math.min(delay, 600) / 1000 }}
    >
      {children}
    </motion.div>
  )
}
