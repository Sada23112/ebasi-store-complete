"use client"

import { Star, Quote } from "lucide-react"
import { SplitText, Eyebrow, Marquee, Reveal } from "@/components/motion/primitives"

const testimonials = [
  {
    id: 1,
    name: "Barsha D.",
    location: "Assam",
    rating: 5,
    comment:
      "The authentic Muga silk Mekhela Sador quality from Ms Ebasi Store is unmatched. The Guna zari work and weaving precision are exceptional.",
    product: "Muga Silk Mekhela Sador",
  },
  {
    id: 2,
    name: "Rupali D.",
    location: "Guwahati",
    rating: 5,
    comment:
      "Ordered a traditional Deori Egu-Jokasiba set via WhatsApp. The direct assistance and prompt dispatch from Dhemaji made the whole experience delightful.",
    product: "Deori Traditional Attire",
  },
  {
    id: 3,
    name: "Nabanita S.",
    location: "Delhi",
    rating: 5,
    comment:
      "Beautiful handloom texture and vibrant color. It feels wonderful supporting genuine traditional Northeast weavers through EBASI STORE.",
    product: "Handwoven Cotton Saree",
  },
]

type T = (typeof testimonials)[number]

function TestimonialCard({ t }: { t: T }) {
  return (
    <figure className="group relative mx-3 w-[300px] shrink-0 rounded-[1.75rem] border border-border bg-card p-7 shadow-[0_20px_40px_-24px_oklch(0.3_0.08_30/0.25)] transition-all duration-500 hover:-translate-y-2 hover:border-primary/30 sm:mx-4 sm:w-[420px] sm:p-9">
      <Quote className="absolute right-7 top-7 h-10 w-10 text-primary/10 transition-colors duration-500 group-hover:text-primary/25" />
      <div className="flex gap-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className={`h-4 w-4 ${i < t.rating ? "fill-gold text-gold" : "text-border"}`} />
        ))}
      </div>
      <blockquote className="mt-5 font-serif text-lg leading-snug text-foreground sm:text-2xl">“{t.comment}”</blockquote>
      <figcaption className="mt-7 flex items-center gap-3 border-t border-border pt-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-primary to-gold text-sm font-semibold text-white">
          {t.name
            .split(" ")
            .map((n) => n[0])
            .join("")}
        </span>
        <div className="min-w-0">
          <p className="font-semibold text-foreground">{t.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {t.location} · {t.product}
          </p>
        </div>
      </figcaption>
    </figure>
  )
}

export function Testimonials() {
  // Repeat so the marquee always overflows the viewport
  const row = [...testimonials, ...testimonials]
  return (
    <section className="below-fold-section relative scroll-mt-24 overflow-hidden bg-secondary/60 py-24 sm:py-32">
      <div className="mx-auto mb-14 max-w-7xl px-4 text-center sm:mb-20">
        <Eyebrow className="justify-center">Kind Words</Eyebrow>
        <SplitText
          as="h2"
          text="Loved across Assam & beyond"
          className="mx-auto mt-5 max-w-3xl font-serif text-4xl font-semibold leading-[1.02] tracking-tight text-foreground sm:text-6xl lg:text-7xl"
        />
        <Reveal delay={0.2}>
          <p className="mx-auto mt-5 max-w-xl text-muted-foreground">
            Real words from customers who wear our weaves for weddings, Bihu and every day in between.
          </p>
        </Reveal>
      </div>

      <div className="space-y-6 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
        <Marquee duration={50}>
          {row.map((t, i) => (
            <TestimonialCard key={`a${i}`} t={t} />
          ))}
        </Marquee>
        <Marquee duration={60} reverse className="hidden md:flex">
          {[...row].reverse().map((t, i) => (
            <TestimonialCard key={`b${i}`} t={t} />
          ))}
        </Marquee>
      </div>
    </section>
  )
}
