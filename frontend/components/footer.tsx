"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { Instagram, MapPin, Phone, MessageCircle, Youtube, Facebook, Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useStore } from "@/lib/store-context"
import { trackWhatsAppConversion } from "@/lib/analytics"
import { SplitText, Magnetic, Reveal } from "@/components/motion/primitives"
import { ArrowUpRight } from "lucide-react"
import { m, useReducedMotion } from "framer-motion"

export function Footer() {
  const pathname = usePathname()
  const { store, socialLinks } = useStore()
  const reduce = useReducedMotion()

  if (pathname?.startsWith('/admin')) {
    return null
  }

  const enabledSocialLinks = socialLinks.filter((s) => s.is_enabled)

  const renderSocialIcon = (platform: string) => {
    switch (platform) {
      case 'instagram':
        return <Instagram className="h-4 w-4" aria-hidden="true" />
      case 'youtube':
        return <Youtube className="h-4 w-4" aria-hidden="true" />
      case 'facebook':
        return <Facebook className="h-4 w-4" aria-hidden="true" />
      case 'whatsapp':
        return <MessageCircle className="h-4 w-4" aria-hidden="true" />
      default:
        return <Globe className="h-4 w-4" aria-hidden="true" />
    }
  }

  const getSocialButtonClass = (platform: string) => {
    switch (platform) {
      case 'instagram':
        return "border-primary text-primary hover:bg-primary hover:text-primary-foreground"
      case 'youtube':
        return "border-red-600 text-red-600 hover:bg-red-600 hover:text-white"
      case 'facebook':
        return "border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white"
      case 'whatsapp':
        return "border-green-600 text-green-600 hover:bg-green-600 hover:text-white"
      default:
        return "border-border text-foreground hover:bg-muted"
    }
  }

  return (
    <footer className="below-fold-section relative overflow-hidden bg-secondary/70 pt-0">
      <div className="gamosa-band" aria-hidden />

      {/* Closing call-to-action */}
      <div className="container mx-auto px-4 pb-16 pt-20 sm:px-6 sm:pt-28 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-10 border-b border-border pb-16 md:flex-row md:items-end">
          <SplitText
            as="h2"
            text="Find your weave. Let's talk."
            className="max-w-3xl font-serif text-5xl font-semibold leading-[0.98] tracking-tight text-foreground sm:text-7xl lg:text-8xl"
          />
          <Reveal delay={0.2}>
            <Magnetic strength={0.4}>
              <a
                href={`https://wa.me/${store.whatsapp_number || store.phone_raw}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppConversion({ source: "footer" })}
                className="group relative flex h-36 w-36 flex-col items-center justify-center gap-1 overflow-hidden rounded-full bg-primary text-center text-sm font-semibold text-primary-foreground shadow-2xl sm:h-44 sm:w-44"
              >
                <span className="absolute inset-0 scale-0 rounded-full bg-ink transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-100" />
                <ArrowUpRight className="relative h-6 w-6 transition-transform duration-500 group-hover:rotate-45" />
                <span className="relative">Chat on<br />WhatsApp</span>
              </a>
            </Magnetic>
          </Reveal>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo, Description & Social */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3.5">
              <Image
                src={store.logo_url || "/images/branding/logo.png"}
                alt={`${store.name} logo`}
                width={56}
                height={56}
                className="h-14 w-14 rounded-full object-cover shadow-md ring-1 ring-primary-dark/15 shrink-0"
              />
              <div>
                <h3 className="text-3xl font-serif font-semibold text-foreground">{store.name}</h3>
                <p className="text-xs text-primary font-semibold tracking-wider uppercase mt-0.5">
                  {store.enterprise_name}
                </p>
              </div>
            </div>
            <p className="text-muted-foreground max-w-md text-sm leading-relaxed">
              {store.short_description}
            </p>

            {/* Store Contact Snippet in Footer */}
            <div className="space-y-2 text-xs text-muted-foreground pt-1">
              <div className="flex items-start gap-2">
                <MapPin className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                <span>{store.address_full}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-green-600 shrink-0" />
                <a href={`tel:${store.phone_raw}`} className="hover:text-primary transition-colors font-medium">
                  {store.phone_display || store.phone}
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              {enabledSocialLinks.map((social) => (
                <a
                  key={social.id || social.platform}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (social.platform === 'whatsapp') {
                      trackWhatsAppConversion({ source: "footer" })
                    }
                  }}
                  aria-label={`Visit ${store.name} on ${social.display_name || social.platform}`}
                  title={social.display_name || social.platform}
                >
                  <Button
                    variant="outline"
                    size="icon"
                    className={`rounded-full bg-transparent transition-transform duration-300 hover:-translate-y-1 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 focus-visible:ring-2 focus-visible:ring-primary ${getSocialButtonClass(social.platform)}`}
                  >
                    {renderSocialIcon(social.platform)}
                    <span className="sr-only">{social.display_name || social.platform}</span>
                  </Button>
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="font-semibold text-foreground">Explore Store</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/shop" className="inline-block text-muted-foreground transition-all duration-300 hover:translate-x-1 hover:text-primary">
                  All Collections
                </Link>
              </li>
              <li>
                <Link href="/shop?category=traditional-mekhela-chador" className="inline-block text-muted-foreground transition-all duration-300 hover:translate-x-1 hover:text-primary">
                  Mekhela Sador
                </Link>
              </li>
              <li>
                <Link href="/about" className="inline-block text-muted-foreground transition-all duration-300 hover:translate-x-1 hover:text-primary">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="inline-block text-muted-foreground transition-all duration-300 hover:translate-x-1 hover:text-primary">
                  Contact & Location
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies */}
          <div className="space-y-4">
            <h4 className="font-semibold text-foreground">Information & Policies</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <span className="text-muted-foreground block text-xs">
                  Ordering: {store.policies?.payment || "WhatsApp-First (Prepaid / No COD)"}
                </span>
              </li>
              <li>
                <span className="text-muted-foreground block text-xs">
                  Dispatch: {store.policies?.dispatch || "Dhemaji, Assam"}
                </span>
              </li>
              <li className="pt-2">
                <Link href="/privacy-policy" className="inline-block text-muted-foreground transition-all duration-300 hover:translate-x-1 hover:text-primary">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-of-service" className="inline-block text-muted-foreground transition-all duration-300 hover:translate-x-1 hover:text-primary">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-12 pt-8 border-t border-border">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-muted-foreground text-sm">
              © {new Date().getFullYear()} {store.name} ({store.enterprise_name}). All rights reserved.
            </p>
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <span>Handcrafted with pride in {store.address_city || "Dhemaji"}, {store.address_state || "Assam"}</span>
            </div>
          </div>
        </div>
      </div>

      <m.div
        aria-hidden
        className="pointer-events-none mt-10 select-none overflow-hidden"
        initial={reduce ? false : "hidden"}
        whileInView="show"
        viewport={{ once: true, amount: 0.3 }}
      >
        <m.p
          variants={{ hidden: { y: "60%", opacity: 0 }, show: { y: "0%", opacity: 1 } }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="whitespace-nowrap pb-[2vw] text-center font-serif text-[17vw] font-semibold leading-[0.85] tracking-tighter text-primary/[0.12]"
        >
          {store.brand_name || "EBASI STORE"}
        </m.p>
      </m.div>
    </footer>
  )
}

export default Footer
