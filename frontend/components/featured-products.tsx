"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { API_BASE_URL } from "@/lib/constants"
import { useWishlist } from "@/lib/wishlist"
import { ProductGridSkeleton } from "@/components/skeletons"
import { ProductCard, type ProductCardData } from "@/components/product-card"
import { SplitText, Eyebrow, Reveal, Magnetic } from "@/components/motion/primitives"

type Product = ProductCardData & { is_active?: boolean; category: { name: string; slug: string } }

function SectionHeader() {
  return (
    <div className="mb-12 flex flex-col gap-6 sm:mb-16 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <Eyebrow>The Collection</Eyebrow>
        <SplitText
          as="h2"
          text="Woven stories, worn with pride"
          className="mt-5 font-serif text-4xl font-semibold leading-[1.02] tracking-tight text-foreground sm:text-6xl lg:text-7xl"
        />
      </div>
      <Reveal delay={0.2} className="max-w-sm">
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Handpicked trending and bestselling pieces — each one woven by artisans of the Northeast.
        </p>
        <Link
          href="/shop"
          className="group mt-4 inline-flex items-center gap-2 text-sm font-semibold text-foreground"
        >
          <span className="relative">
            View all products
            <span className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-100 bg-foreground transition-transform duration-500 group-hover:origin-left group-hover:scale-x-0" />
            <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-primary transition-transform delay-200 duration-500 group-hover:scale-x-100" />
          </span>
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </Reveal>
    </div>
  )
}

export function FeaturedProducts({ initialProducts }: { initialProducts?: Product[] | null }) {
  const [products, setProducts] = useState<Product[]>(() => initialProducts ?? [])
  const [loading, setLoading] = useState(!initialProducts)
  const { toggle, isSaved } = useWishlist()

  useEffect(() => {
    if (initialProducts && initialProducts.length > 0) return

    async function fetchProducts() {
      try {
        let response = await fetch(`${API_BASE_URL}/products/featured/`)
        let list: Product[] = []
        if (response.ok) {
          const data = await response.json()
          list = Array.isArray(data) ? data : data.results || []
        }
        // Fallback to all products if featured endpoint returns empty
        if (list.length === 0) {
          response = await fetch(`${API_BASE_URL}/products/`)
          if (response.ok) {
            const data = await response.json()
            list = Array.isArray(data) ? data : data.results || []
          }
        }
        setProducts(list.slice(0, 8))
      } catch (error) {
        console.error("Failed to fetch products", error)
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [initialProducts])

  const handleToggle = (product: ProductCardData) => {
    const p = product as Product
    toggle({
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: Number(p.price),
      compare_price: p.compare_price != null ? Number(p.compare_price) : null,
      primary_image: p.primary_image,
      stock_status: p.stock_status,
      category: p.category,
    })
  }

  return (
    <section className="relative scroll-mt-24 bg-background px-4 pb-20 pt-24 sm:pb-28 sm:pt-32">
      <div className="mx-auto max-w-7xl">
        <SectionHeader />

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : products.length === 0 ? (
          <Reveal className="rounded-[2rem] border border-dashed border-border bg-card/60 px-6 py-16 text-center">
            <p className="font-serif text-2xl text-foreground sm:text-3xl">New weaves are on the loom.</p>
            <p className="mt-2 text-sm text-muted-foreground">Check back soon, or browse everything in the store.</p>
          </Reveal>
        ) : (
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 sm:gap-y-14 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product, idx) => (
              <div key={product.id} className={idx % 2 === 1 ? "lg:translate-y-12" : undefined}>
                <ProductCard
                  product={product}
                  index={idx}
                  saved={isSaved(product.id)}
                  onToggleWishlist={handleToggle}
                />
              </div>
            ))}
          </div>
        )}

        <Reveal className="mt-16 flex justify-center sm:mt-24">
          <Magnetic>
            <Link
              href="/shop"
              className="group relative inline-flex h-14 items-center gap-3 overflow-hidden rounded-full border border-foreground/20 px-9 text-sm font-semibold uppercase tracking-[0.15em] text-foreground transition-colors duration-500 hover:text-primary-foreground"
            >
              <span className="absolute inset-0 -z-0 origin-bottom scale-y-0 rounded-full bg-primary transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100" />
              <span className="relative">Explore the full store</span>
              <ArrowRight className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Magnetic>
        </Reveal>
      </div>
    </section>
  )
}
