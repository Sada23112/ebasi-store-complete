"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { m, useReducedMotion } from "framer-motion"
import { Heart, ArrowUpRight, Star } from "lucide-react"
import { cn, getAbsoluteImageUrl, getBadgeInfo } from "@/lib/utils"
import { EASE } from "@/components/motion/primitives"

export interface ProductCardData {
  id: number
  name: string
  price: number | string
  compare_price: number | string | null
  images?: { id: number; image: string; is_primary: boolean }[]
  primary_image?: string | null
  average_rating?: number
  review_count?: number
  is_featured?: boolean
  stock_status: string
  badge?: string | null
  slug: string
  category?: { name: string; slug: string }
}

export function ProductCard({
  product,
  index = 0,
  saved,
  onToggleWishlist,
}: {
  product: ProductCardData
  index?: number
  saved: boolean
  onToggleWishlist: (p: ProductCardData) => void
}) {
  const reduce = useReducedMotion()
  const [pop, setPop] = useState(false)
  const [showSecondary, setShowSecondary] = useState(false)
  const images = product.images || []
  const primary = getAbsoluteImageUrl(product.primary_image || images[0]?.image || null)
  const secondaryRaw = images.find((i) => getAbsoluteImageUrl(i.image) !== primary)?.image
  const secondary = secondaryRaw ? getAbsoluteImageUrl(secondaryRaw) : null
  const isOutOfStock = product.stock_status === "out_of_stock"
  const price = Number(product.price)
  const compare = product.compare_price != null ? Number(product.compare_price) : 0
  const onSale = compare > price
  const discount = onSale ? Math.round(((compare - price) / compare) * 100) : 0
  const badge = product.badge ? getBadgeInfo(product.badge) : product.is_featured ? getBadgeInfo("featured") : null

  return (
    <m.div
      initial={reduce ? false : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.7, ease: EASE, delay: (index % 4) * 0.08 }}
      className="group relative"
      onMouseEnter={secondary && !showSecondary ? () => setShowSecondary(true) : undefined}
      onFocus={secondary && !showSecondary ? () => setShowSecondary(true) : undefined}
    >
      <Link href={`/product/${product.slug || product.id}`} className="block focus-visible:outline-none">
        <div className="relative aspect-[3/4] overflow-hidden rounded-[1.25rem] bg-muted sm:rounded-[1.75rem]">
          <Image
            src={primary}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={cn(
              "object-cover transition-all duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.08]",
              secondary && showSecondary && "group-hover:opacity-0",
            )}
          />
          {secondary && showSecondary && (
            <Image
              src={secondary}
              alt=""
              aria-hidden
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="scale-110 object-cover opacity-0 transition-all duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-100 group-hover:opacity-100"
            />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-100" />

          {/* Badges */}
          <div className="pointer-events-none absolute left-2.5 top-2.5 z-10 flex flex-col gap-1.5 sm:left-4 sm:top-4">
            {isOutOfStock && (
              <span className="rounded-full bg-ink/90 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider text-white sm:text-[10px]">
                Sold out
              </span>
            )}
            {onSale && (
              <span className="rounded-full bg-primary px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider text-primary-foreground sm:text-[10px]">
                −{discount}%
              </span>
            )}
            {badge && (
              <span className="rounded-full bg-background/85 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider text-foreground sm:text-[10px]">
                {badge.label}
              </span>
            )}
          </div>

          {/* Hover CTA */}
          <div className="absolute inset-x-2.5 bottom-2.5 z-10 sm:inset-x-4 sm:bottom-4">
            <div className="flex translate-y-0 items-center justify-between rounded-full bg-background/95 py-1.5 pl-4 pr-1.5 text-xs font-semibold text-foreground opacity-100 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:translate-y-[140%] sm:py-2 sm:pl-5 sm:pr-2 sm:text-sm sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
              {isOutOfStock ? "Inquire restock" : "View piece"}
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-500 group-hover:rotate-45 sm:h-8 sm:w-8">
                <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </span>
            </div>
          </div>
        </div>

        <div className="mt-3 space-y-1 px-1 sm:mt-5">
          {product.category?.name && (
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground sm:text-[11px]">
              {product.category.name}
            </p>
          )}
          <h3 className="line-clamp-2 font-serif text-base font-semibold leading-snug text-foreground transition-colors duration-300 group-hover:text-primary sm:text-xl">
            {product.name}
          </h3>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-sm font-semibold text-foreground sm:text-base">₹{product.price}</span>
            {onSale && (
              <span className="text-xs text-muted-foreground line-through sm:text-sm">₹{product.compare_price}</span>
            )}
            {!!product.review_count && (
              <span className="ml-auto flex items-center gap-1 text-[11px] text-muted-foreground sm:text-xs">
                <Star className="h-3 w-3 fill-gold text-gold" />
                {(product.average_rating || 0).toFixed(1)}
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Wishlist */}
      <button
        type="button"
        aria-label={saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setPop(true)
          setTimeout(() => setPop(false), 400)
          onToggleWishlist(product)
        }}
        className={cn(
          "absolute right-2.5 top-2.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-background/90 shadow-md transition-all duration-300 hover:scale-110 active:scale-90 sm:right-4 sm:top-4 sm:h-10 sm:w-10",
          saved ? "text-primary" : "text-foreground",
          pop && "animate-heart-pop",
        )}
      >
        <Heart className={cn("h-4 w-4", saved && "fill-current")} />
      </button>
    </m.div>
  )
}
