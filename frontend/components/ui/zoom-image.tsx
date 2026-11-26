"use client"

import { useState, useRef, type MouseEvent } from "react"
import Image from "next/image"
import { ZoomIn } from "lucide-react"
import { cn } from "@/lib/utils"

interface ZoomableImageProps {
    src: string
    alt: string
    width?: number
    height?: number
    className?: string
    priority?: boolean
}

export function ZoomableImage({ src, alt, width, height, className, priority = false }: ZoomableImageProps) {
    const [currentSrc, setCurrentSrc] = useState(src)
    const [showZoom, setShowZoom] = useState(false)
    const [hasZoomed, setHasZoomed] = useState(false)
    const imageRef = useRef<HTMLDivElement>(null)
    const lensRef = useRef<HTMLDivElement>(null)
    const rectRef = useRef<DOMRect | null>(null)

    const handleMouseEnter = () => {
        if (imageRef.current) {
            rectRef.current = imageRef.current.getBoundingClientRect()
        }
        setHasZoomed(true)
        setShowZoom(true)
    }

    const handleMouseLeave = () => {
        rectRef.current = null
        setShowZoom(false)
    }

    const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
        const rect = rectRef.current || imageRef.current?.getBoundingClientRect()
        if (!rect || !lensRef.current) return

        const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))
        const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100))

        lensRef.current.style.backgroundPosition = `${x}% ${y}%`
    }

    return (
        <div
            ref={imageRef}
            className={cn("relative overflow-hidden cursor-crosshair group select-none", className)}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onMouseMove={handleMouseMove}
        >
            <Image
                src={currentSrc}
                alt={alt}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                priority={priority}
                fetchPriority={priority ? "high" : undefined}
                onError={() => setCurrentSrc("/images/placeholders/placeholder.svg")}
            />

            {/* Inspect Hint Badge */}
            <div className="absolute top-3 right-3 hidden md:flex items-center gap-1.5 bg-background/80 backdrop-blur-md text-foreground text-[11px] font-medium px-2.5 py-1 rounded-full border border-white/40 shadow-xs pointer-events-none transition-opacity duration-300 opacity-90 group-hover:opacity-0 z-10">
                <ZoomIn className="h-3 w-3 text-primary" />
                Hover to inspect weave
            </div>

            {/* Desktop Zoom Lens (lazily bound on first hover; updated without React re-renders) */}
            <div
                ref={lensRef}
                className={cn(
                    "absolute inset-0 pointer-events-none hidden md:block transition-opacity duration-300 ease-out",
                    showZoom ? "opacity-100" : "opacity-0"
                )}
                style={{
                    backgroundImage: hasZoomed ? `url(${currentSrc})` : undefined,
                    backgroundPosition: "50% 50%",
                    backgroundSize: "220%",
                    backgroundRepeat: "no-repeat",
                }}
            />
        </div>
    )
}
