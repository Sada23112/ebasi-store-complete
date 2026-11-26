import { HeroSection } from "@/components/hero-section"
import { FeaturedProducts } from "@/components/featured-products"
import { Promotions } from "@/components/promotions"
import { Testimonials } from "@/components/testimonials"
import { InstagramFeed } from "@/components/instagram-feed"
import { StoreLocation } from "@/components/store-location"
import { API_BASE_URL } from "@/lib/constants"

async function getInitialFeaturedProducts() {
  try {
    let response = await fetch(`${API_BASE_URL}/products/featured/`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(2500),
    })
    let list: any[] = []
    if (response.ok) {
      const data = await response.json()
      list = Array.isArray(data) ? data : data.results || []
    }
    if (list.length === 0) {
      response = await fetch(`${API_BASE_URL}/products/`, {
        next: { revalidate: 60 },
        signal: AbortSignal.timeout(2500),
      })
      if (response.ok) {
        const data = await response.json()
        list = Array.isArray(data) ? data : data.results || []
      }
    }
    return list.length > 0 ? list.slice(0, 8) : null
  } catch {
    return null
  }
}

export default async function HomePage() {
  const initialProducts = await getInitialFeaturedProducts()

  return (
    <div className="min-h-screen bg-background">
      <main>
        <HeroSection />
        <FeaturedProducts initialProducts={initialProducts} />
        <Promotions />
        <Testimonials />
        <InstagramFeed />
        <StoreLocation />
      </main>
    </div>
  )
}
