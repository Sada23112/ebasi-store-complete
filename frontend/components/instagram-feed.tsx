"use client"

import { Button } from "@/components/ui/button"
import { Instagram, Loader2 } from "lucide-react"
import Image from "next/image"
import { useEffect, useState } from "react"
import { getInstagramPosts, type InstagramPost } from "@/lib/instagram"
import { STORE_INFO } from "@/lib/constants"
import { SplitText, Eyebrow, Reveal } from "@/components/motion/primitives"

export function InstagramFeed() {
  const [posts, setPosts] = useState<InstagramPost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getInstagramPosts()
      .then(setPosts)
      .finally(() => setLoading(false))
  }, [])

  return (
    <section className="py-24 sm:py-32 px-4 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <Eyebrow className="justify-center">{STORE_INFO.instagram.handle}</Eyebrow>
          <SplitText
            as="h2"
            text="Shop the look"
            className="mt-5 font-serif text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-tight text-foreground"
          />
          <Reveal delay={0.15}>
            <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
              Get inspired by our community and shop authentic traditional attire directly
            </p>
          </Reveal>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : posts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            {posts.map((post, i) => (
              <Reveal key={post.id} delay={(i % 6) * 0.07} y={40} className={i % 2 ? "lg:mt-10" : ""}>
              <a
                href={post.permalink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={post.caption ? `View Instagram post: ${post.caption.slice(0, 60)}` : "View Instagram post on traditional attire"}
                className="group relative overflow-hidden rounded-2xl aspect-[4/5] block focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Image
                  src={post.media_type === "VIDEO" ? (post.thumbnail_url || post.media_url) : post.media_url}
                  alt={post.caption || "Ms Ebasi Store traditional attire look on Instagram"}
                  width={300}
                  height={300}
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)]"
                  unoptimized
                />
                <div className="absolute inset-0 bg-primary/70 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <div className="text-white text-center p-2">
                    <Instagram className="h-6 w-6 mx-auto mb-2" aria-hidden="true" />
                    <p className="text-xs line-clamp-2 mt-1 opacity-90">{post.caption}</p>
                  </div>
                </div>
              </a>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <Instagram className="h-12 w-12 mx-auto mb-4 opacity-50" aria-hidden="true" />
            <p className="text-lg">Follow us on Instagram {STORE_INFO.instagram.handle} to see our latest styles!</p>
          </div>
        )}

        <div className="text-center">
          <a
            href={STORE_INFO.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Follow ${STORE_INFO.instagram.handle} on Instagram`}
          >
            <Button variant="outline" size="lg" className="rounded-full h-14 px-9 bg-transparent hover:bg-primary hover:text-primary-foreground min-h-[44px] focus-visible:ring-2 focus-visible:ring-primary">
              <Instagram className="h-4 w-4 mr-2" aria-hidden="true" />
              Follow {STORE_INFO.instagram.handle}
            </Button>
          </a>
        </div>
      </div>
    </section>
  )
}
