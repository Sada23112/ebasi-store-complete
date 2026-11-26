"use client"

import { useState, useEffect, useRef, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Search, Grid3X3, List, Star, SlidersHorizontal, Loader2, Heart, AlertTriangle, RefreshCw } from "lucide-react"
import Image from "next/image"
import { ScrollReveal } from "@/components/scroll-reveal"
import { ProductGridSkeleton } from "@/components/skeletons"
import Link from "next/link"
import { getAbsoluteImageUrl, getBadgeInfo } from "@/lib/utils"
import { API_BASE_URL } from "@/lib/constants"
import { api } from "@/lib/api"
import { useWishlist } from "@/lib/wishlist"
import { trackSearch } from "@/lib/analytics"
import { ProductCard } from "@/components/product-card"
import { SplitText, Eyebrow, Reveal, Marquee } from "@/components/motion/primitives"

const BADGES = [
  { key: "All", label: "All Badges" },
  { key: "trending", label: "Trending" },
  { key: "new_arrival", label: "New Arrival" },
  { key: "best_seller", label: "Best Seller" },
  { key: "hot", label: "Hot" },
  { key: "limited_edition", label: "Limited Edition" },
  { key: "featured", label: "Featured" }
]

interface FilterSidebarProps {
  searchQuery: string
  setSearchQuery: (value: string) => void
  categories: any[]
  selectedCategory: string
  setSelectedCategory: (value: string) => void
  selectedBadge: string
  setSelectedBadge: (value: string) => void
  priceRange: number[]
  setPriceRange: (value: number[]) => void
  dbMinPrice: number
  dbMaxPrice: number
  showInStockOnly: boolean
  setShowInStockOnly: (value: boolean) => void
  showOnSaleOnly: boolean
  setShowOnSaleOnly: (value: boolean) => void
  clearAllFilters: () => void
}

function FilterSidebar({
  searchQuery,
  setSearchQuery,
  categories,
  selectedCategory,
  setSelectedCategory,
  selectedBadge,
  setSelectedBadge,
  priceRange,
  setPriceRange,
  dbMinPrice,
  dbMaxPrice,
  showInStockOnly,
  setShowInStockOnly,
  showOnSaleOnly,
  setShowOnSaleOnly,
  clearAllFilters,
}: FilterSidebarProps) {
  const hasActiveFilters = searchQuery !== "" || selectedCategory !== "All" || selectedBadge !== "All" || showInStockOnly || showOnSaleOnly || priceRange[0] > dbMinPrice || priceRange[1] < dbMaxPrice

  return (
    <div className="bg-card/80 backdrop-blur-md rounded-[1.75rem] border border-border/60 p-6 space-y-6 shadow-[0_20px_40px_-28px_oklch(0.3_0.08_30/0.3)]">
      <div className="flex items-center justify-between border-b pb-3">
        <h2 className="font-serif font-bold text-foreground text-lg flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-primary" /> Filter Products
        </h2>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearAllFilters} className="text-xs text-primary hover:text-primary/80 h-auto p-0 font-medium">
            Clear all
          </Button>
        )}
      </div>

      {/* Search */}
      <div>
        <label htmlFor="catalog-search-input" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Search Catalog</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <Input
            id="catalog-search-input"
            aria-label="Search catalog for sarees, mekhela, and traditional attire"
            placeholder="Search silk, mekhela, saree..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-10 text-sm bg-background/80 transition-all duration-300 focus:ring-2 focus:ring-primary/20 rounded-xl"
          />
        </div>
      </div>

      {/* Categories */}
      <div>
        <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Categories</label>
        <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
          {categories.map((category) => {
            const isActive = selectedCategory === category.slug
            return (
              <Button
                key={category.slug}
                variant={isActive ? "default" : "ghost"}
                className={cn(
                  "w-full justify-between text-sm h-9 px-3 rounded-xl transition-all duration-200 active:scale-[0.98]",
                  isActive ? "bg-primary text-primary-foreground font-medium shadow-xs" : "text-foreground/80 hover:bg-muted/50 hover:text-foreground"
                )}
                onClick={() => setSelectedCategory(category.slug)}
              >
                <span>{category.name}</span>
                {isActive && <span className="text-xs">✓</span>}
              </Button>
            )
          })}
        </div>
      </div>

      {/* Badges */}
      <div>
        <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Collection Badge</label>
        <div className="flex flex-wrap gap-1.5">
          {BADGES.map((badgeItem) => {
            const isActive = selectedBadge === badgeItem.key
            return (
              <Button
                key={badgeItem.key}
                variant={isActive ? "default" : "outline"}
                className={cn(
                  "text-xs h-7 px-2.5 rounded-lg transition-all duration-200 active:scale-[0.98]",
                  isActive ? "bg-primary text-primary-foreground font-semibold shadow-xs" : "bg-transparent hover:border-primary/40 text-muted-foreground"
                )}
                onClick={() => setSelectedBadge(badgeItem.key)}
                size="sm"
              >
                {badgeItem.label}
              </Button>
            )
          })}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider">Price Range</label>
          <span className="text-xs font-medium text-foreground">
            ₹{(priceRange[0] || 0).toLocaleString("en-IN")} - ₹{(priceRange[1] || dbMaxPrice).toLocaleString("en-IN")}
          </span>
        </div>
        <div className="px-1 pt-2">
          <Slider 
             value={priceRange} 
             onValueChange={setPriceRange} 
             max={dbMaxPrice} 
             min={dbMinPrice} 
             step={250} 
             className="mb-2" 
          />
        </div>
      </div>

      {/* Availability */}
      <div className="pt-1 border-t">
        <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">Availability & Offers</label>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Checkbox id="in-stock" checked={showInStockOnly} onCheckedChange={(checked) => setShowInStockOnly(checked as boolean)} />
            <label htmlFor="in-stock" className="text-sm text-foreground cursor-pointer select-none font-medium">
              In Stock Only
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="on-sale" checked={showOnSaleOnly} onCheckedChange={(checked) => setShowOnSaleOnly(checked as boolean)} />
            <label htmlFor="on-sale" className="text-sm text-foreground cursor-pointer select-none font-medium">
              On Sale Items
            </label>
          </div>
        </div>
      </div>

      {hasActiveFilters && (
        <Button variant="outline" onClick={clearAllFilters} className="w-full bg-transparent border-dashed text-xs h-9 rounded-xl transition-all active:scale-[0.98]">
          Reset All Filters
        </Button>
      )}
    </div>
  )
}

function ShopContent() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchInput, setSearchInput] = useState("")
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [selectedBadge, setSelectedBadge] = useState("All")
  const [priceRange, setPriceRange] = useState<number[]>([0, 1000000])
  const [appliedPriceRange, setAppliedPriceRange] = useState<number[] | null>(null)
  const [dbMinPrice, setDbMinPrice] = useState<number>(0)
  const [dbMaxPrice, setDbMaxPrice] = useState<number>(1000000)
  const [sortBy, setSortBy] = useState("default")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [showInStockOnly, setShowInStockOnly] = useState(false)
  const [showOnSaleOnly, setShowOnSaleOnly] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [poppingId, setPoppingId] = useState<number | null>(null)

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  // Categories states
  const [categories, setCategories] = useState<any[]>([{ name: "All", slug: "All" }])

  const { toggle, isSaved } = useWishlist()

  const isInternalUrlUpdate = useRef(false)
  const lastSyncedSearchRef = useRef<string | null>(null)
  const priceBoundsInitializedRef = useRef(false)

  useEffect(() => {
    async function fetchCategories() {
      try {
        const data = await api.getCategories()
        if (Array.isArray(data) && data.length > 0) {
          setCategories([{ name: "All", slug: "All" }, ...data])
        }
      } catch (error) {
        console.error("Failed to fetch categories", error)
      }
    }
    fetchCategories()
    setMounted(true)
  }, [])

  useEffect(() => {
    const qParam = searchParams.get("q") || searchParams.get("search") || ""
    const catParam = searchParams.get("category") || "All"
    const badgeParam = searchParams.get("badge") || "All"

    if (isInternalUrlUpdate.current) {
      isInternalUrlUpdate.current = false
      lastSyncedSearchRef.current = qParam
      return
    }

    if (lastSyncedSearchRef.current === null || lastSyncedSearchRef.current !== qParam) {
      setSearchInput(qParam)
      setDebouncedSearchQuery(qParam)
      lastSyncedSearchRef.current = qParam
    }

    if (catParam) setSelectedCategory(catParam)
    if (badgeParam) setSelectedBadge(badgeParam)
  }, [searchParams])

  // 350ms debounce before updating URL, firing analytics trackSearch, and querying products
  useEffect(() => {
    if (searchInput === debouncedSearchQuery) return

    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchInput)
      setCurrentPage(1)
      updateQueryParams(searchInput, selectedCategory, selectedBadge)
      if (searchInput.trim()) {
        trackSearch(searchInput.trim(), { source: "shop_query" })
      }
    }, 350)

    return () => clearTimeout(timer)
  }, [searchInput, debouncedSearchQuery, selectedCategory, selectedBadge])

  const updateQueryParams = (newSearch: string, newCat: string, newBadge: string) => {
    isInternalUrlUpdate.current = true
    lastSyncedSearchRef.current = newSearch.trim()

    const params = new URLSearchParams()
    if (newSearch.trim()) params.set("search", newSearch.trim())
    if (newCat && newCat !== "All") params.set("category", newCat)
    if (newBadge && newBadge !== "All") params.set("badge", newBadge)

    const queryString = params.toString()
    router.replace(queryString ? `/shop?${queryString}` : "/shop", { scroll: false })
  }

  const [hasError, setHasError] = useState(false)

  // Debounce slider drags so moving the price thumb doesn't fire a request per pixel
  useEffect(() => {
    if (!priceBoundsInitializedRef.current) return
    const isAtDefaultBounds = priceRange[0] <= dbMinPrice && priceRange[1] >= dbMaxPrice
    const timer = setTimeout(() => {
      if (isAtDefaultBounds) {
        setAppliedPriceRange((prev) => (prev === null ? null : null))
      } else {
        setAppliedPriceRange((prev) =>
          prev && prev[0] === priceRange[0] && prev[1] === priceRange[1] ? prev : [priceRange[0], priceRange[1]]
        )
      }
    }, 250)
    return () => clearTimeout(timer)
  }, [priceRange[0], priceRange[1], dbMinPrice, dbMaxPrice])

  useEffect(() => {
    const controller = new AbortController()

    async function loadProducts() {
      try {
        setLoading(true)
        setHasError(false)

        let ordering = "-created_at"
        if (sortBy === "price-low") ordering = "price"
        if (sortBy === "price-high") ordering = "-price"
        if (sortBy === "rating") ordering = "-annotated_avg_rating"
        if (sortBy === "newest") ordering = "-created_at"

        const params: any = {
          page: currentPage,
          ordering: ordering,
        }

        if (sortBy === "featured") {
          params.is_featured = "true"
        }

        if (debouncedSearchQuery) params.search = debouncedSearchQuery
        if (selectedCategory && selectedCategory !== "All") params.category = selectedCategory
        if (selectedBadge && selectedBadge !== "All") params.badge = selectedBadge

        if (appliedPriceRange) {
          if (appliedPriceRange[0] > dbMinPrice) params.min_price = appliedPriceRange[0]
          if (appliedPriceRange[1] < dbMaxPrice) params.max_price = appliedPriceRange[1]
        }

        if (showInStockOnly) params.in_stock = "true"
        if (showOnSaleOnly) params.on_sale = "true"

        const queryParams = new URLSearchParams()
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== "") {
            queryParams.append(key, String(value))
          }
        })

        const response = await fetch(`${API_BASE_URL}/products/?${queryParams.toString()}`, {
          signal: controller.signal,
        })
        if (response.ok) {
          const data = await response.json()
          const list = data.results || []
          setProducts(list)

          const pageSize = 20
          setTotalPages(Math.ceil((data.count || list.length) / pageSize))

          if (data.max_price !== undefined && !priceBoundsInitializedRef.current) {
            priceBoundsInitializedRef.current = true
            const roundedMin = Math.floor(parseFloat(data.min_price || 0))
            const roundedMax = Math.ceil(parseFloat(data.max_price)) || 100000
            setDbMinPrice(roundedMin)
            setDbMaxPrice(roundedMax)
            setPriceRange([roundedMin, roundedMax])
          }
        } else {
          setHasError(true)
        }
      } catch (error: any) {
        if (error?.name === "AbortError") return
        console.error("Failed to fetch products", error)
        setHasError(true)
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }
    loadProducts()
    return () => controller.abort()
  }, [currentPage, debouncedSearchQuery, selectedCategory, selectedBadge, appliedPriceRange?.[0], appliedPriceRange?.[1], sortBy, showInStockOnly, showOnSaleOnly])

  const handleSetSearchInput = (val: string) => {
    setSearchInput(val)
  }
  const handleSetSelectedCategory = (val: string) => {
    setSelectedCategory(val)
    setCurrentPage(1)
    updateQueryParams(debouncedSearchQuery, val, selectedBadge)
  }
  const handleSetSelectedBadge = (val: string) => {
    setSelectedBadge(val)
    setCurrentPage(1)
    updateQueryParams(debouncedSearchQuery, selectedCategory, val)
  }
  const handleSetPriceRange = (val: number[]) => {
    setPriceRange(val)
    setCurrentPage(1)
  }
  const handleSetShowInStockOnly = (val: boolean) => {
    setShowInStockOnly(val)
    setCurrentPage(1)
  }
  const handleSetShowOnSaleOnly = (val: boolean) => {
    setShowOnSaleOnly(val)
    setCurrentPage(1)
  }
  const handleSetSortBy = (val: string) => {
    setSortBy(val)
    setCurrentPage(1)
  }

  const clearAllFilters = () => {
    isInternalUrlUpdate.current = true
    lastSyncedSearchRef.current = ""
    setSearchInput("")
    setDebouncedSearchQuery("")
    setSelectedCategory("All")
    setSelectedBadge("All")
    setAppliedPriceRange(null)
    setPriceRange([dbMinPrice, dbMaxPrice])
    setShowInStockOnly(false)
    setShowOnSaleOnly(false)
    setCurrentPage(1)
    router.replace("/shop", { scroll: false })
  }

  const handleWishlistToggle = (e: React.MouseEvent, product: any) => {
    e.preventDefault()
    e.stopPropagation()
    setPoppingId(product.id)
    setTimeout(() => setPoppingId(null), 350)
    toggle({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      compare_price: product.compare_price,
      primary_image: product.primary_image,
      stock_status: product.stock_status,
      category: product.category,
    })
  }

  const filteredProducts = products

  const filtersProps = {
    searchQuery: searchInput,
    setSearchQuery: handleSetSearchInput,
    categories,
    selectedCategory,
    setSelectedCategory: handleSetSelectedCategory,
    selectedBadge,
    setSelectedBadge: handleSetSelectedBadge,
    priceRange,
    setPriceRange: handleSetPriceRange,
    dbMinPrice,
    dbMaxPrice,
    showInStockOnly,
    setShowInStockOnly: handleSetShowInStockOnly,
    showOnSaleOnly,
    setShowOnSaleOnly: handleSetShowOnSaleOnly,
    clearAllFilters,
  }

  return (
    <main className="pb-16">
      {/* Header */}
      <section className="grain relative isolate overflow-hidden px-4 pb-14 pt-32 sm:pb-20 sm:pt-40">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="animate-aurora absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full text-primary/15" />
          <div className="animate-aurora absolute -right-32 top-10 h-[380px] w-[380px] rounded-full text-gold/25" style={{ animationDelay: "-7s" }} />
        </div>
        <div className="mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <Eyebrow>The Store</Eyebrow>
            <h1 className="mt-5 font-serif text-5xl font-semibold leading-[0.95] tracking-tight text-foreground sm:text-7xl lg:text-8xl">
              <SplitText text="Shop the" className="block" />
              <SplitText text="Collection" delay={0.15} className="block italic" wordClassName="text-shine pr-[0.06em]" />
            </h1>
          </div>
          <Reveal delay={0.3} className="max-w-sm">
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Explore our complete collection of Assamese Mekhela Sadors, Sarees and Ethnic Wear — woven by artisans of the Northeast.
            </p>
          </Reveal>
        </div>
      </section>

      {categories.length > 1 && (
        <div className="border-y border-border bg-card/60 py-3">
          <Marquee duration={45}>
            {(() => {
              const real = categories.filter((c: any) => c.slug !== "All")
              // Repeat short lists so the ticker always spans the viewport
              const reps = Math.max(1, Math.ceil(8 / real.length))
              return Array.from({ length: reps }, () => real).flat()
            })().map((c: any, i: number) => (
              <button
                key={`${c.slug || c.id}-${i}`}
                type="button"
                onClick={() => handleSetSelectedCategory(c.slug)}
                className="group mx-2 flex items-center gap-3 rounded-full px-4 py-1.5 font-serif text-xl italic text-foreground/70 transition-colors hover:bg-primary hover:text-primary-foreground sm:text-2xl"
              >
                {c.name}
                <span className="text-sm not-italic text-gold group-hover:text-primary-foreground" aria-hidden>✦</span>
              </button>
            ))}
          </Marquee>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-8">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-80 flex-shrink-0">
            <div className="sticky top-24">
              <FilterSidebar {...filtersProps} />
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3 sm:gap-4">
              <div className="flex items-center justify-between sm:justify-start gap-3 w-full sm:w-auto">
                {mounted && (
                  <Sheet>
                    <SheetTrigger asChild>
                      <Button variant="outline" className="lg:hidden rounded-full bg-transparent px-5 active:scale-95 transition-all h-10 min-h-[44px] sm:min-h-0">
                        <SlidersHorizontal className="h-4 w-4 mr-2" />
                        Filters
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="w-80 max-w-[calc(100vw-2.5rem)] p-4 sm:p-6 overflow-y-auto">
                      <SheetHeader className="mb-4">
                        <SheetTitle className="font-serif text-xl">Filter Collection</SheetTitle>
                      </SheetHeader>
                      <div className="max-h-[calc(100vh-6rem)] overflow-y-auto pr-1">
                        <FilterSidebar {...filtersProps} />
                      </div>
                    </SheetContent>
                  </Sheet>
                )}

                <span className="text-xs sm:text-sm text-muted-foreground font-medium"><span className="font-serif text-lg font-semibold text-foreground sm:text-xl">{filteredProducts.length}</span> pieces</span>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
                {/* Sort */}
                <Select value={sortBy} onValueChange={handleSetSortBy}>
                  <SelectTrigger className="w-full sm:w-52 h-10 rounded-full px-4 transition-all text-xs sm:text-sm">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">All Products (Default)</SelectItem>
                    <SelectItem value="newest">Newest Arrivals</SelectItem>
                    <SelectItem value="featured">Featured Items Only</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                  </SelectContent>
                </Select>

                {/* View Toggle */}
                <div className="flex rounded-full border p-0.5 overflow-hidden shrink-0" role="group" aria-label="Product display layout">
                  <Button
                    variant={viewMode === "grid" ? "default" : "ghost"}
                    size="sm"
                    aria-pressed={viewMode === "grid"}
                    aria-label="Switch to grid view"
                    onClick={() => setViewMode("grid")}
                    className="rounded-full transition-all h-9 w-9 px-0 min-h-[36px]"
                  >
                    <Grid3X3 className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">Grid View</span>
                  </Button>
                  <Button
                    variant={viewMode === "list" ? "default" : "ghost"}
                    size="sm"
                    aria-pressed={viewMode === "list"}
                    aria-label="Switch to list view"
                    onClick={() => setViewMode("list")}
                    className="rounded-full transition-all h-9 w-9 px-0 min-h-[36px]"
                  >
                    <List className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">List View</span>
                  </Button>
                </div>
              </div>
            </div>

            {loading ? (
              <ProductGridSkeleton count={8} />
            ) : hasError ? (
              <div className="text-center py-16 bg-muted/20 rounded-2xl p-8 animate-fade-up max-w-md mx-auto" role="alert">
                <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-primary" aria-hidden="true" />
                </div>
                <p className="text-lg font-medium text-foreground mb-2">Unable to Load Products</p>
                <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                  We couldn't connect to the server to fetch the collection. Please check your connection and try again.
                </p>
                <Button onClick={() => setCurrentPage(1)} className="active:scale-95 transition-all min-h-[44px]">
                  <RefreshCw className="h-4 w-4 mr-2" aria-hidden="true" />
                  Retry Connection
                </Button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-16 bg-muted/20 rounded-2xl p-8 animate-fade-up" role="status">
                <p className="text-lg font-medium text-foreground mb-2">No products match your current filters</p>
                <p className="text-sm text-muted-foreground mb-4">Try clearing filters or searching with a different term.</p>
                <Button onClick={clearAllFilters} className="active:scale-95 transition-all min-h-[44px]">Clear All Filters</Button>
              </div>
            ) : (
              <>
                <div
                  className={cn(
                    "transition-all duration-500 animate-fade-in",
                    viewMode === "grid"
                      ? "grid grid-cols-2 md:grid-cols-3 gap-x-3 gap-y-10 sm:gap-x-6 sm:gap-y-14"
                      : "space-y-4"
                  )}
                >
                  {filteredProducts.map((product, idx) => {
                    const saved = isSaved(product.id)
                    const isOutOfStock = product.stock_status === 'out_of_stock'

                    if (viewMode === "grid") {
                      return (
                        <ProductCard
                          key={product.id}
                          product={product}
                          index={idx}
                          saved={saved}
                          onToggleWishlist={(p) =>
                            toggle({
                              id: p.id,
                              name: p.name,
                              slug: p.slug,
                              price: product.price,
                              compare_price: product.compare_price,
                              primary_image: product.primary_image,
                              stock_status: product.stock_status,
                              category: product.category,
                            })
                          }
                        />
                      )
                    }

                    return (
                      <ScrollReveal key={product.id} delay={Math.min(idx, 6) * 60} className="relative group flex flex-col">
                        <Card
                          className={cn(
                            "overflow-hidden rounded-[1.5rem] border border-border/60 hover:border-primary/30 hover:shadow-[0_24px_48px_-20px_oklch(0.3_0.08_30/0.3)] hover:-translate-y-1 transition-all duration-500 h-full flex flex-col justify-between bg-card",
                            viewMode === "list" ? "flex-col sm:flex-row sm:items-stretch" : ""
                          )}
                        >
                          {/* Image Container */}
                          <div className={cn(
                            "relative overflow-hidden shrink-0 bg-muted hover-scale-img",
                            viewMode === "list" ? "w-full sm:w-56 md:w-64 h-48 sm:h-auto rounded-t-2xl sm:rounded-l-2xl sm:rounded-tr-none" : "h-48 sm:h-80 rounded-t-2xl"
                          )}>
                            <Link href={`/product/${product.slug || product.id}`} className="block w-full h-full cursor-pointer focus-visible:ring-2 focus-visible:ring-primary rounded-t-2xl sm:rounded-l-2xl">
                              <Image
                                src={getAbsoluteImageUrl(product.primary_image || null)}
                                alt={product.name}
                                width={400}
                                height={500}
                                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                                className={cn(
                                  "w-full h-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]",
                                  viewMode === "list" ? "rounded-t-2xl sm:rounded-l-2xl sm:rounded-tr-none" : "rounded-t-2xl"
                                )}
                              />
                            </Link>

                            {/* Wishlist Button - sibling to Link, avoiding button in link nesting */}
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
                              className={cn(
                                "absolute top-2 right-2 sm:top-3 sm:right-3 z-20 h-8 w-8 rounded-full bg-background/80 backdrop-blur-sm shadow-md transition-all active:scale-90 focus-visible:ring-2 focus-visible:ring-primary",
                                saved ? "text-red-500 hover:text-red-600" : "text-muted-foreground hover:text-foreground",
                                poppingId === product.id && "animate-heart-pop"
                              )}
                              onClick={(e) => handleWishlistToggle(e, product)}
                              title={saved ? "Remove from wishlist" : "Save to wishlist"}
                            >
                              <Heart className={`h-4 w-4 ${saved ? "fill-current" : ""}`} aria-hidden="true" />
                            </Button>

                            <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex flex-col gap-1 z-10 pointer-events-none">
                              {isOutOfStock && <Badge variant="secondary" className="bg-red-600 text-white text-[10px] sm:text-xs px-1.5 py-0 h-4 sm:h-5 shadow-sm">Out of Stock</Badge>}
                              {product.compare_price && parseFloat(product.compare_price) > parseFloat(product.price) && (
                                <Badge className={getBadgeInfo('sale')?.className + " text-[10px] sm:text-xs px-1.5 py-0 h-4 sm:h-5 shadow-sm"}>
                                  Sale
                                </Badge>
                              )}
                              {product.badge ? (
                                getBadgeInfo(product.badge) && (
                                  <Badge className={getBadgeInfo(product.badge)?.className + " text-[10px] sm:text-xs px-1.5 py-0 h-4 sm:h-5 shadow-sm"}>
                                    {getBadgeInfo(product.badge)?.label}
                                  </Badge>
                                )
                              ) : (
                                product.is_featured && (
                                  <Badge className={getBadgeInfo('trending')?.className + " text-[10px] sm:text-xs px-1.5 py-0 h-4 sm:h-5 shadow-sm"}>
                                    Trending
                                  </Badge>
                                )
                              )}
                            </div>
                          </div>

                          {/* Content */}
                          <CardContent className={cn(
                            "p-3 sm:p-4 flex flex-1 flex-col justify-between",
                            viewMode === "list" ? "sm:flex-row sm:items-center sm:justify-between gap-4" : ""
                          )}>
                            {/* Product Info */}
                            <div className="space-y-1.5 flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 mb-1">
                                <div className="flex items-center">
                                  {[...Array(5)].map((_, i) => (
                                    <Star
                                      key={i}
                                      className={`h-3 w-3 ${i < Math.floor(product.average_rating || 0) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                                        }`}
                                    />
                                  ))}
                                </div>
                                <span className="text-xs text-muted-foreground">({product.review_count || 0})</span>
                              </div>

                              <Link href={`/product/${product.slug || product.id}`} className="block group/title">
                                <h3 className="font-serif font-semibold text-foreground group-hover/title:text-primary transition-colors line-clamp-2 text-lg sm:text-2xl leading-snug tracking-tight">
                                  {product.name}
                                </h3>
                              </Link>

                              <p className="text-[10px] sm:text-xs text-muted-foreground font-medium uppercase tracking-wider">
                                {product.category?.name || "Uncategorized"}
                              </p>

                              {viewMode === "list" && (
                                <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 mt-2 hidden md:block max-w-xl">
                                  {product.short_description || product.description}
                                </p>
                              )}
                            </div>

                            {/* Price & Action */}
                            <div className={cn(
                              "flex shrink-0",
                              viewMode === "list" ? "flex-col sm:w-44 md:w-52 sm:border-l sm:pl-4 md:pl-6 sm:py-2 gap-3 justify-center" : "flex-col gap-2 mt-3"
                            )}>
                              <div className="flex flex-col">
                                <span className="text-base sm:text-lg font-bold text-foreground">₹{product.price}</span>
                                {product.compare_price && parseFloat(product.compare_price) > parseFloat(product.price) && (
                                  <span className="text-xs sm:text-sm text-muted-foreground line-through">₹{product.compare_price}</span>
                                )}
                              </div>

                              <div className="w-full">
                                <Button
                                  asChild
                                  size="sm"
                                  className={cn(
                                    "w-full rounded-full text-center font-medium transition-all duration-300 active:scale-[0.98]",
                                    isOutOfStock ? "bg-amber-600 hover:bg-amber-700 text-white" : ""
                                  )}
                                >
                                  <Link href={`/product/${product.slug || product.id}`}>
                                    {isOutOfStock ? "Inquire Restock" : "View Details"}
                                  </Link>
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </ScrollReveal>
                    )
                  })}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <nav aria-label="Pagination Navigation" className="flex justify-center items-center gap-2 mt-12 pt-6 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      aria-label="Go to previous page"
                      disabled={currentPage === 1}
                      onClick={() => {
                        setCurrentPage((prev) => Math.max(prev - 1, 1))
                        window.scrollTo({ top: 0, behavior: "smooth" })
                      }}
                      className="rounded-full px-5 bg-transparent text-foreground hover:bg-foreground hover:text-background active:scale-95 transition-all"
                    >
                      Previous
                    </Button>
                    <span className="px-4 text-sm font-medium text-muted-foreground" aria-current="page">
                      <span className="font-serif text-2xl text-foreground">{currentPage}</span> / {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      aria-label="Go to next page"
                      disabled={currentPage === totalPages}
                      onClick={() => {
                        setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                        window.scrollTo({ top: 0, behavior: "smooth" })
                      }}
                      className="rounded-full px-5 bg-transparent text-foreground hover:bg-foreground hover:text-background active:scale-95 transition-all"
                    >
                      Next
                    </Button>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

export default function ShopPage() {
  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={
        <div className="max-w-7xl mx-auto px-4 pt-28 pb-16">
          <ProductGridSkeleton count={8} />
        </div>
      }>
        <ShopContent />
      </Suspense>
    </div>
  )
}
