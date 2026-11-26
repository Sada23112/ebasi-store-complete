"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  m,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  animate,
  useReducedMotion,
} from "framer-motion"
import { cn } from "@/lib/utils"

export const EASE = [0.16, 1, 0.3, 1] as const

/** Word-by-word masked headline reveal. */
export function SplitText({
  text,
  className,
  wordClassName,
  delay = 0,
  stagger = 0.06,
  as: Tag = "span",
}: {
  text: string
  className?: string
  wordClassName?: string
  delay?: number
  stagger?: number
  as?: "span" | "h1" | "h2" | "h3" | "p"
}) {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" })
  const reduce = useReducedMotion()
  const words = text.split(" ")
  const MotionTag = m[Tag]

  return (
    <MotionTag ref={ref as never} className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]">
          <m.span
            className={cn("inline-block", wordClassName)}
            initial={reduce ? false : { y: "105%" }}
            animate={inView ? { y: "0%" } : undefined}
            transition={{ duration: 0.8, ease: EASE, delay: delay + i * stagger }}
          >
            {w}
          </m.span>
          {i < words.length - 1 && " "}
        </span>
      ))}
    </MotionTag>
  )
}

/** Fade/slide reveal on scroll (opacity + transform only, so it stays on the GPU). `blur` is kept for API compatibility. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
  x = 0,
  blur = true,
  once = true,
}: {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
  x?: number
  blur?: boolean
  once?: boolean
}) {
  const reduce = useReducedMotion()
  return (
    <m.div
      className={className}
      initial={reduce ? false : { opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.7, ease: EASE, delay }}
    >
      {children}
    </m.div>
  )
}

/** Image that unveils with GPU-composited opacity & scale. */
export function ImageReveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion()
  return (
    <m.div
      className={cn("overflow-hidden", className)}
      initial={reduce ? false : { opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.8, ease: EASE, delay }}
    >
      <m.div
        className="h-full w-full"
        initial={reduce ? false : { scale: 1.12 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, ease: EASE, delay }}
      >
        {children}
      </m.div>
    </m.div>
  )
}

/** Element that gently follows the cursor while hovered. */
export function Magnetic({ children, className, strength = 0.35 }: { children: ReactNode; className?: string; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const rectRef = useRef<DOMRect | null>(null)
  const reduce = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 200, damping: 15, mass: 0.3 })
  const sy = useSpring(y, { stiffness: 200, damping: 15, mass: 0.3 })

  if (reduce) {
    return <div className={cn("inline-block", className)}>{children}</div>
  }

  return (
    <m.div
      ref={ref}
      className={cn("inline-block", className)}
      style={{ x: sx, y: sy }}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse" && ref.current) {
          rectRef.current = ref.current.getBoundingClientRect()
        }
      }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return
        const r = rectRef.current || ref.current?.getBoundingClientRect()
        if (!r) return
        x.set((e.clientX - (r.left + r.width / 2)) * strength)
        y.set((e.clientY - (r.top + r.height / 2)) * strength)
      }}
      onPointerLeave={() => {
        rectRef.current = null
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </m.div>
  )
}

/** Infinite horizontal ticker. Children are rendered twice for a seamless loop. */
export function Marquee({
  children,
  className,
  duration = 40,
  reverse = false,
}: {
  children: ReactNode
  className?: string
  duration?: number
  reverse?: boolean
}) {
  return (
    <div className={cn("marquee relative flex overflow-hidden", className)}>
      <div
        className={cn("marquee-track", reverse && "reverse")}
        style={{ ["--marquee-duration" as string]: `${duration}s` }}
      >
        <div className="flex shrink-0 items-stretch">{children}</div>
        <div className="flex shrink-0 items-stretch" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  )
}

/** Number that counts up when scrolled into view. */
export function CountUp({ to, suffix = "", className, duration = 1.6 }: { to: number; suffix?: string; className?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  const [val, setVal] = useState(reduce ? to : 0)

  useEffect(() => {
    if (!inView || reduce) {
      if (reduce) setVal(to)
      return
    }
    const c = animate(0, to, { duration, ease: EASE, onUpdate: (v) => setVal(Math.round(v)) })
    return () => c.stop()
  }, [inView, to, duration, reduce])

  return (
    <span ref={ref} className={className}>
      {val.toLocaleString("en-IN")}
      {suffix}
    </span>
  )
}

/** Vertical parallax wrapper — content drifts relative to scroll. */
export function Parallax({ children, className, offset = 80 }: { children: ReactNode; className?: string; offset?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [offset, -offset])
  return (
    <div ref={ref} className={className}>
      <m.div style={{ y }} className="h-full w-full">
        {children}
      </m.div>
    </div>
  )
}

/** Thin page-scroll progress bar pinned to the top (pure CSS scroll-driven animation). */
export function ScrollProgress() {
  return (
    <div
      aria-hidden="true"
      className="scroll-progress-bar pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-primary via-gold to-primary"
    />
  )
}

/** 3D tilt card that follows the pointer. */
export function Tilt({ children, className, max = 8 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const rectRef = useRef<DOMRect | null>(null)
  const reduce = useReducedMotion()
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const srx = useSpring(rx, { stiffness: 150, damping: 18 })
  const sry = useSpring(ry, { stiffness: 150, damping: 18 })

  if (reduce) {
    return <div className={className}>{children}</div>
  }

  return (
    <m.div
      ref={ref}
      className={className}
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 900 }}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse" && ref.current) {
          rectRef.current = ref.current.getBoundingClientRect()
        }
      }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return
        const r = rectRef.current || ref.current?.getBoundingClientRect()
        if (!r) return
        const px = (e.clientX - r.left) / r.width - 0.5
        const py = (e.clientY - r.top) / r.height - 0.5
        ry.set(px * max * 2)
        rx.set(-py * max * 2)
      }}
      onPointerLeave={() => {
        rectRef.current = null
        rx.set(0)
        ry.set(0)
      }}
    >
      {children}
    </m.div>
  )
}

/** Small uppercase section eyebrow with a drawn line. */
export function Eyebrow({ children, className, light = false }: { children: ReactNode; className?: string; light?: boolean }) {
  const reduce = useReducedMotion()
  return (
    <Reveal y={12} blur={false} className={cn("flex items-center gap-3", className)}>
      <m.span
        className={cn("h-px w-10 origin-left", light ? "bg-gold" : "bg-primary")}
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}
      />
      <span className={cn("text-[11px] sm:text-xs font-semibold uppercase tracking-[0.3em]", light ? "text-gold" : "text-primary")}>
        {children}
      </span>
    </Reveal>
  )
}
