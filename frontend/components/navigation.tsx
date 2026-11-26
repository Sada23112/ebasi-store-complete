"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter, usePathname } from "next/navigation"
import { Search, Menu, X, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { useWishlist } from "@/lib/wishlist"

import { triggerNavigationStart } from "@/components/navigation-progress-bar"
import { STORE_INFO } from "@/lib/constants"
import { trackWhatsAppConversion, trackSearch } from "@/lib/analytics"
import { useStore } from "@/lib/store-context"
import { m, useScroll, useMotionValueEvent, useReducedMotion } from "framer-motion"

export function Navigation() {
  const pathname = usePathname()
  const { store } = useStore()
  const [isOpen, setIsOpen] = useState(false)
  const [isSearchExpanded, setIsSearchExpanded] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [isScrolled, setIsScrolled] = useState(false)
  const [animateBadge, setAnimateBadge] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const searchContainerRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const { count: wishlistCount } = useWishlist()

  const [hidden, setHidden] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0
    // Only touch React state when the value actually flips
    const scrolled = y > 20
    const hide = y > prev && y > 240 && !isSearchExpanded
    setIsScrolled((v) => (v === scrolled ? v : scrolled))
    setHidden((v) => (v === hide ? v : hide))
  })

  useEffect(() => {
    if (wishlistCount > 0) {
      setAnimateBadge(true)
      const timer = setTimeout(() => setAnimateBadge(false), 400)
      return () => clearTimeout(timer)
    }
  }, [wishlistCount])

  const menuItems = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
  ]

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      trackSearch(searchQuery.trim(), { source: "navbar" })
      triggerNavigationStart()
      router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`)
      setIsSearchExpanded(false)
      setSearchQuery("")
    }
  }

  const handleSearchExpand = () => {
    setIsSearchExpanded(true)
    setTimeout(() => {
      searchInputRef.current?.focus()
    }, 150)
  }

  const handleSearchCollapse = () => {
    setIsSearchExpanded(false)
    setSearchQuery("")
  }

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isSearchExpanded) {
        setIsSearchExpanded(false)
        setSearchQuery("")
      }
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node) &&
        isSearchExpanded &&
        !searchQuery
      ) {
        setIsSearchExpanded(false)
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isSearchExpanded, searchQuery])

  if (pathname?.startsWith('/admin')) {
    return null
  }

  const isActive = (href: string) => (href === "/" ? pathname === "/" : !!pathname?.startsWith(href))
  const brand = store.brand_name || "EBASI STORE"
  const logoSrc = store.logo_url || "/images/branding/logo.png"

  return (
    <m.nav
      aria-label="Main Navigation"
      initial={reduce ? false : { y: -80, opacity: 0 }}
      animate={{ y: hidden ? -110 : 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 px-2 pt-2 sm:px-6 sm:pt-3"
    >
      <div
        className={cn(
          "pointer-events-auto mx-auto max-w-6xl rounded-full px-3 sm:px-6 transition-[background-color,border-color,box-shadow] duration-300",
          isScrolled
            ? "border border-border/60 bg-background/95 shadow-[0_12px_32px_-12px_oklch(0.3_0.08_30/0.22)] backdrop-blur-sm"
            : "border border-transparent bg-transparent"
        )}
      >
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" aria-label="Ms Ebasi Store Home" className="group flex items-center gap-2.5">
              <Image
                src={logoSrc}
                alt={`${brand} logo`}
                width={40}
                height={40}
                priority
                className="h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover shadow-sm ring-1 ring-primary-dark/15 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
              />
              <span className="relative block overflow-hidden font-serif text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                <span className="block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">{brand}</span>
                <span aria-hidden className="absolute inset-0 block translate-y-full italic text-primary transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0">{brand}</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="flex items-center gap-1 rounded-full p-1" onMouseLeave={() => setHovered(null)}>
              {menuItems.map((item) => {
                const active = isActive(item.href)
                const highlight = hovered ? hovered === item.href : active
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onMouseEnter={() => setHovered(item.href)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-primary",
                      highlight ? "text-background" : "text-foreground/75 hover:text-foreground"
                    )}
                  >
                    {highlight && (
                      <m.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-full bg-foreground"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    <span className="relative">{item.name}</span>
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Right side icons */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* Search container */}
            <div ref={searchContainerRef} className="relative hidden sm:flex items-center">
              <div
                className={`flex items-center transition-all duration-300 ease-in-out ${isSearchExpanded ? "w-80 bg-background border border-border rounded-full shadow-lg" : "w-10"
                  }`}
              >
                {isSearchExpanded ? (
                  <form onSubmit={handleSearchSubmit} role="search" className="flex items-center w-full">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                      <input
                        ref={searchInputRef}
                        type="search"
                        aria-label="Search for products"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search for sarees, mekhela..."
                        className="w-full pl-10 pr-10 py-2 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none text-sm"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery("")}
                          aria-label="Clear search input"
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary rounded"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </form>
                ) : (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleSearchExpand}
                    aria-label="Open search bar"
                    className="text-foreground transition-colors active:scale-95 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0"
                  >
                    <Search className="h-5 w-5" aria-hidden="true" />
                    <span className="sr-only">Search</span>
                  </Button>
                )}
              </div>
              {isSearchExpanded && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleSearchCollapse}
                  aria-label="Close search"
                  className="ml-2 text-foreground transition-colors active:scale-95 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0"
                >
                  <X className="h-4 w-4" />
                  <span className="sr-only">Close search</span>
                </Button>
              )}
            </div>

            {/* Wishlist Link with Badge */}
            <Link href="/wishlist" aria-label={`Saved Wishlist, ${wishlistCount} item${wishlistCount !== 1 ? 's' : ''}`}>
              <Button variant="ghost" size="icon" className="relative text-foreground transition-colors active:scale-95 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0">
                <Heart className="h-5 w-5" aria-hidden="true" />
                {wishlistCount > 0 && (
                  <span
                    className={cn(
                      "absolute -top-1 -right-1 bg-primary text-primary-foreground text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center transition-transform",
                      animateBadge && "animate-badge-bounce"
                    )}
                    aria-hidden="true"
                  >
                    {wishlistCount}
                  </span>
                )}
                <span className="sr-only">Wishlist ({wishlistCount})</span>
              </Button>
            </Link>

            {/* WhatsApp CTA */}
            <a
              href={`${STORE_INFO.whatsappUrl}?text=${encodeURIComponent("Hi! I'm interested in your products.")}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppConversion({ source: "navbar" })}
              aria-label="Order via WhatsApp directly"
              className="hidden sm:inline-flex"
            >
              <Button size="sm" className="h-10 rounded-full bg-[#25D366] px-5 text-white font-semibold shadow-[0_8px_24px_-8px_rgba(37,211,102,0.7)] transition-all duration-300 hover:bg-[#1ebe5b] hover:shadow-[0_12px_30px_-8px_rgba(37,211,102,0.9)] active:scale-[0.98]">
                <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                Order via WhatsApp
              </Button>
            </a>

            {/* Mobile menu button */}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open mobile menu" className="md:hidden min-h-[44px] min-w-[44px]">
                  <Menu className="h-5 w-5" aria-hidden="true" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full max-w-full overflow-y-auto border-l-0 bg-background sm:w-[440px] sm:max-w-[440px]">
                <div className="gamosa-band absolute inset-x-0 bottom-0" aria-hidden />
                <div className="mt-12 flex flex-col space-y-3 px-2 pb-10">
                  <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-primary">Menu</p>
                  {menuItems.map((item, i) => (
                    <m.div
                      key={item.name}
                      initial={reduce ? false : { opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: 0.05 + i * 0.05 }}
                    >
                      <Link
                        href={item.href}
                        className={cn(
                          "group flex min-h-[44px] items-baseline gap-4 rounded-md px-3 py-1 font-serif text-5xl font-semibold tracking-tight transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-primary",
                          isActive(item.href) ? "italic text-primary" : "text-foreground hover:italic hover:text-primary"
                        )}
                        onClick={() => setIsOpen(false)}
                      >
                        <span className="font-sans text-xs font-medium text-muted-foreground">0{i + 1}</span>
                        {item.name}
                      </Link>
                    </m.div>
                  ))}

                  <Link
                    href="/wishlist"
                    className="text-foreground hover:text-primary transition-colors duration-200 px-3 py-2.5 text-lg font-medium flex items-center justify-between min-h-[44px] focus-visible:ring-2 focus-visible:ring-primary rounded-md"
                    onClick={() => setIsOpen(false)}
                  >
                    <span className="flex items-center gap-2">
                      <Heart className="h-5 w-5 text-primary" aria-hidden="true" /> Saved Wishlist
                    </span>
                    {wishlistCount > 0 && (
                      <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full" aria-label={`${wishlistCount} items`}>
                        {wishlistCount}
                      </span>
                    )}
                  </Link>

                  <div className="pt-4 border-t border-border">
                    <form onSubmit={handleSearchSubmit} role="search" className="mb-4">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        <input
                          type="search"
                          aria-label="Search catalog"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search products..."
                          className="w-full pl-10 pr-4 py-2.5 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
                        />
                      </div>
                    </form>
                  </div>

                  {/* WhatsApp CTA in mobile menu */}
                  <div className="pt-4 border-t border-border">
                    <a
                      href={`${STORE_INFO.whatsappUrl}?text=${encodeURIComponent("Hi! I'm interested in your products.")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Order via WhatsApp"
                      onClick={() => {
                        setIsOpen(false)
                        trackWhatsAppConversion({ source: "mobile_menu" })
                      }}
                    >
                      <Button size="lg" className="w-full bg-green-600 hover:bg-green-700 text-white font-medium min-h-[44px]">
                        <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                        </svg>
                        Order via WhatsApp
                      </Button>
                    </a>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </m.nav>
  )
}

export default Navigation
