"use client"

import { useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion"
import { Instagram, ArrowRight, ArrowDown, Sparkles } from "lucide-react"
import { useStore } from "@/lib/store-context"
import { SplitText, Magnetic, Marquee, EASE } from "@/components/motion/primitives"

const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1200&auto=format&fit=crop"

function RotatingBadge() {
  const text = "HANDWOVEN IN ASSAM • EBASI STORE • "
  return (
    <div className="relative h-28 w-28 sm:h-36 sm:w-36">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full animate-spin-slow" aria-hidden>
        <defs>
          <path id="circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <text className="fill-foreground" style={{ fontSize: 8.2, fontWeight: 600 }}>
          <textPath href="#circle" textLength={236} lengthAdjust="spacing">{text}</textPath>
        </text>
      </svg>
      <div className="absolute inset-[30%] flex items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
        <Sparkles className="h-5 w-5" />
      </div>
    </div>
  )
}

export function HeroSection() {
  const { hero, store, getSocialUrl } = useStore()
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const imgY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "18%"])
  const imgScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1, 1.12])
  const textY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "35%"])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  if (hero.is_active === false) return null

  const instagramUrl = getSocialUrl("instagram")
  const heroImageSrc = hero.image_url || hero.image_url_fallback || DEFAULT_IMAGE
  const heading = hero.heading || "Style that Speaks. Fashion that Lasts."
  const [line1, ...rest] = heading.split(".")
  const line2 = rest.join(".").trim()
  const specialties = store.specialties?.length
    ? store.specialties
    : ["Deori Egu-Jokasiba", "Mekhela Sador", "Traditional Sarees", "Gamusa", "Handloom Silk & Cotton"]

  return (
    <>
      <section
        ref={ref}
        className="grain relative isolate flex min-h-[100svh] items-center overflow-hidden bg-background pt-28 pb-16 lg:pt-32"
      >
        {/* Animated aurora backdrop */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="animate-aurora absolute -top-40 -left-32 h-[520px] w-[520px] rounded-full bg-primary/15 blur-[120px]" />
          <div
            className="animate-aurora absolute top-1/3 -right-40 h-[480px] w-[480px] rounded-full bg-gold/25 blur-[120px]"
            style={{ animationDelay: "-6s" }}
          />
          <div
            className="animate-aurora absolute -bottom-40 left-1/3 h-[420px] w-[420px] rounded-full bg-primary/10 blur-[100px]"
            style={{ animationDelay: "-12s" }}
          />
          {/* fine woven grid */}
          <div className="absolute inset-0 opacity-[0.05] [background-image:linear-gradient(var(--foreground)_1px,transparent_1px),linear-gradient(90deg,var(--foreground)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        </div>

        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Copy */}
            <motion.div style={{ y: textY, opacity: fade }} className="lg:col-span-7">
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
                className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card/70 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-primary shadow-sm backdrop-blur"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                </span>
                {hero.badge_text || "New Season Arrivals"}
              </motion.div>

              <h1 className="font-serif text-[2.8rem] font-semibold leading-[0.95] tracking-tight text-foreground sm:text-7xl lg:text-[5.6rem] xl:text-[6.4rem]">
                <SplitText text={line2 ? `${line1.trim()}.` : heading} delay={0.2} className="block" />
                {line2 && (
                  <SplitText
                    text={line2}
                    delay={0.45}
                    className="block italic"
                    wordClassName="text-shine pr-[0.06em]"
                  />
                )}
              </h1>

              <motion.p
                initial={reduce ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, ease: EASE, delay: 0.9 }}
                className="mt-7 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
              >
                {hero.subheading ||
                  "Discover the perfect blend of traditional elegance and modern style at EBASI STORE."}
              </motion.p>

              <motion.div
                initial={reduce ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, ease: EASE, delay: 1.05 }}
                className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center"
              >
                <Magnetic>
                  <Link
                    href={hero.cta_link || "/shop"}
                    className="group relative inline-flex h-14 w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-foreground px-8 text-sm font-semibold uppercase tracking-[0.15em] text-background shadow-xl sm:w-auto"
                  >
                    <span className="absolute inset-0 translate-y-full rounded-full bg-primary transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0" />
                    <span className="relative">{hero.cta_text || "Shop Collection"}</span>
                    <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-background/15 transition-transform duration-500 group-hover:rotate-[-45deg]">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </Link>
                </Magnetic>
                {hero.secondary_cta_link && (
                  <a
                    href={hero.secondary_cta_link.startsWith("http") ? hero.secondary_cta_link : instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Follow Ms Ebasi Store on Instagram"
                    className="group inline-flex h-14 items-center justify-center gap-2 rounded-full border border-foreground/15 px-7 text-sm font-semibold text-foreground transition-colors duration-300 hover:border-primary hover:text-primary"
                  >
                    <Instagram className="h-4 w-4 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110" />
                    {hero.secondary_cta_text || "Follow Us"}
                  </a>
                )}
              </motion.div>

              <motion.div
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 1.3 }}
                className="mt-12 hidden items-center gap-3 text-xs font-medium uppercase tracking-[0.25em] text-muted-foreground lg:flex"
              >
                <span className="flex h-10 w-6 justify-center rounded-full border border-foreground/25 pt-2">
                  <motion.span
                    className="h-2 w-1 rounded-full bg-primary"
                    animate={reduce ? undefined : { y: [0, 12, 0], opacity: [1, 0.2, 1] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                  />
                </span>
                Scroll to explore <ArrowDown className="h-3.5 w-3.5" />
              </motion.div>
            </motion.div>

            {/* Visual */}
            <div className="relative lg:col-span-5">
              <motion.div
                initial={reduce ? false : { clipPath: "inset(100% 0% 0% 0% round 999px 999px 24px 24px)" }}
                animate={{ clipPath: "inset(0% 0% 0% 0% round 999px 999px 24px 24px)" }}
                transition={{ duration: 1.4, ease: EASE, delay: 0.3 }}
                className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-t-full rounded-b-3xl bg-muted shadow-[0_40px_80px_-30px_oklch(0.3_0.08_30/0.45)] lg:max-w-none"
              >
                <motion.div style={{ y: imgY, scale: imgScale }} className="absolute inset-[-6%]">
                  <motion.div
                    className="relative h-full w-full"
                    initial={reduce ? false : { scale: 1.35 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 2, ease: EASE, delay: 0.3 }}
                  >
                    <Image
                      src={heroImageSrc}
                      alt={hero.image_alt || "Authentic handcrafted Assamese Mekhela Sador"}
                      fill
                      priority
                      sizes="(max-width: 1024px) 90vw, 40vw"
                      className="object-cover"
                    />
                  </motion.div>
                </motion.div>
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
                <div className="absolute inset-3 rounded-t-full rounded-b-2xl border border-white/30" />

                <motion.div
                  initial={reduce ? false : { opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1, ease: EASE, delay: 1.2 }}
                  className="absolute inset-x-5 bottom-5 rounded-2xl border border-white/20 bg-white/10 p-4 text-white backdrop-blur-xl sm:inset-x-7 sm:bottom-7"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold">Featured</p>
                  <h3 className="mt-1 font-serif text-xl font-semibold sm:text-2xl">
                    {hero.floating_card_title || "Handcrafted Mekhela Sador"}
                  </h3>
                  <p className="mt-1 text-xs text-white/80">
                    {hero.floating_card_subtitle || "Explore our handpicked curation of elegant Assamese wear."}
                  </p>
                </motion.div>
              </motion.div>

              <motion.div
                initial={reduce ? false : { opacity: 0, scale: 0.5, rotate: -45 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 1.2, ease: EASE, delay: 1 }}
                className="absolute -left-2 top-6 sm:-left-8 lg:-left-14"
              >
                <div className="rounded-full bg-background/80 p-1 shadow-xl backdrop-blur">
                  <RotatingBadge />
                </div>
              </motion.div>

              <div aria-hidden className="animate-float absolute -right-3 bottom-24 hidden h-24 w-24 rounded-full border border-gold/50 sm:block" />
            </div>
          </div>
        </div>
      </section>

      {/* Specialty ticker */}
      <div className="relative z-10 -rotate-[1.2deg] scale-[1.02] bg-primary py-4 text-primary-foreground shadow-xl sm:py-5">
        <Marquee duration={35}>
          {specialties.map((s) => (
            <span key={s} className="flex items-center self-center">
              <span className="px-6 font-serif text-2xl italic sm:px-10 sm:text-4xl">{s}</span>
              <span className="text-xl text-gold sm:text-2xl" aria-hidden>
                ✦
              </span>
            </span>
          ))}
        </Marquee>
      </div>
    </>
  )
}
