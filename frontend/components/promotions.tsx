"use client"

import Link from "next/link"
import { ArrowUpRight, MessageCircle, Sparkles, Store, Clock } from "lucide-react"
import { m, useReducedMotion } from "framer-motion"
import { SplitText, Eyebrow, Reveal, Tilt, CountUp, EASE } from "@/components/motion/primitives"

const BENEFITS = [
  {
    icon: MessageCircle,
    title: "WhatsApp-first ordering",
    text: "Instant chat, video calls & real product photos before you buy.",
  },
  {
    icon: Sparkles,
    title: "Authentic handlooms",
    text: "Genuine Assamese traditional wear, sourced from local weavers.",
  },
  {
    icon: Store,
    title: "Dhemaji boutique pickup",
    text: "Visit us in person, or get India-wide dispatch to your door.",
  },
]

export function Promotions() {
  const reduce = useReducedMotion()

  return (
    <section className="below-fold-section grain relative isolate overflow-hidden bg-ink px-4 py-24 text-white sm:py-32">
      {/* Glow field */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="animate-aurora absolute -left-40 top-0 h-[600px] w-[600px] rounded-full text-primary/40" />
        <div
          className="animate-aurora absolute -right-40 bottom-0 h-[500px] w-[500px] rounded-full text-gold/20"
          style={{ animationDelay: "-9s" }}
        />
      </div>
      <div className="gamosa-band absolute inset-x-0 top-0 opacity-60" aria-hidden />

      <div className="mx-auto max-w-7xl">
        <div className="mb-14 grid gap-8 md:grid-cols-2 md:items-end sm:mb-20">
          <div>
            <Eyebrow light>Current Offers</Eyebrow>
            <SplitText
              as="h2"
              text="Celebrate every season in silk"
              className="mt-5 font-serif text-4xl font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl"
            />
          </div>
          <Reveal delay={0.2}>
            <p className="max-w-md text-base leading-relaxed text-white/70 md:ml-auto">
              Discover featured offers on traditional Assamese wear and order directly on WhatsApp — with custom
              fitting help from our boutique.
            </p>
          </Reveal>
        </div>

        {/* Bento */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Reveal className="lg:col-span-7" y={50}>
            <Tilt max={4} className="h-full">
              <Link
                href="/shop"
                className="group relative flex h-full min-h-[380px] flex-col justify-between overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary via-primary to-primary-dark p-8 sm:min-h-[440px] sm:p-12"
              >
                <div
                  aria-hidden
                  className="absolute -right-24 -top-24 h-80 w-80 rounded-full border-[40px] border-gold/20 transition-transform duration-[1.5s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-125 group-hover:rotate-45"
                />
                <div
                  aria-hidden
                  className="absolute -bottom-32 -left-10 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,oklch(0.76_0.13_78/0.35),transparent)] transition-opacity duration-700 group-hover:opacity-60"
                />
                <div className="relative">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] backdrop-blur">
                    <Clock className="h-3.5 w-3.5" /> Limited time
                  </span>
                  <h3 className="mt-6 max-w-lg font-serif text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">
                    Festive Mekhela Sador Collection
                  </h3>
                  <p className="mt-4 max-w-md text-white/80">
                    Our exclusive handpicked collection of traditional sarees and Mekhela Sadors — available while
                    stocks last.
                  </p>
                </div>
                <div className="relative mt-10 flex items-center justify-between">
                  <span className="text-sm font-semibold uppercase tracking-[0.2em]">Browse collection</span>
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-primary transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-45 group-hover:scale-110">
                    <ArrowUpRight className="h-6 w-6" />
                  </span>
                </div>
              </Link>
            </Tilt>
          </Reveal>

          <div className="grid gap-5 lg:col-span-5">
            <Reveal delay={0.1} y={50}>
              <Link
                href="/shop"
                className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 transition-colors duration-500 hover:border-gold/40 hover:bg-white/[0.07]"
              >
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">New collection</span>
                <div className="mt-6">
                  <h3 className="font-serif text-3xl font-semibold sm:text-4xl">Designer Ethnic Wear</h3>
                  <p className="mt-2 text-white/60">Contemporary ethnic pieces with custom fitting via WhatsApp.</p>
                </div>
                <div className="mt-8 flex items-end justify-between">
                  <div>
                    <span className="text-xs uppercase tracking-[0.2em] text-white/50">Starting from</span>
                    <p className="font-serif text-5xl font-semibold text-gold">₹999</p>
                  </div>
                  <ArrowUpRight className="h-8 w-8 text-white/60 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-gold" />
                </div>
              </Link>
            </Reveal>
            <Reveal delay={0.2} y={50}>
              <div className="flex h-full items-center gap-6 rounded-[2rem] bg-gold p-8 text-ink">
                <p className="font-serif text-6xl font-semibold leading-none sm:text-7xl">
                  <CountUp to={100} suffix="%" />
                </p>
                <p className="text-sm font-medium leading-snug">
                  Genuine Assamese handloom — straight from the weavers of the Northeast.
                </p>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Benefits */}
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          {BENEFITS.map((b, i) => (
            <m.div
              key={b.title}
              initial={reduce ? false : { opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 0.7, ease: EASE, delay: i * 0.1 }}
              className="group relative overflow-hidden rounded-[1.5rem] border border-white/10 p-7"
            >
              <span className="absolute inset-0 origin-bottom scale-y-0 bg-white/[0.06] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100" />
              <div className="relative">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-gold transition-all duration-500 group-hover:rotate-[360deg] group-hover:bg-gold group-hover:text-ink">
                  <b.icon className="h-5 w-5" />
                </span>
                <h4 className="mt-6 font-serif text-2xl font-semibold">{b.title}</h4>
                <p className="mt-2 text-sm text-white/60">{b.text}</p>
              </div>
            </m.div>
          ))}
        </div>
      </div>
    </section>
  )
}
