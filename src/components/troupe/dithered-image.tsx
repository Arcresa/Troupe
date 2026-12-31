"use client"

import * as React from "react"
import { BAYER } from "@/lib/troupe/dither"
import { cn } from "@/lib/utils"

export interface DitheredImageProps extends Omit<React.ComponentProps<"span">, "children"> {
  src: string
  /** What the picture shows. Leave it empty for decoration. */
  alt: string
  /** Side of one dot in pixels. */
  dot?: number
  /** Width divided by height. */
  ratio?: number
  /** Dots stand for light parts and not for dark ones. For dark surfaces. */
  invert?: boolean
  /** Shows the picture itself while someone points at it or focuses it. */
  reveal?: boolean
}
/** Any photo in the kit's square dots, in the text colour. Site photos, portraits and scans from many places start to look like one set. */
export function DitheredImage({ src, alt, dot = 3, ratio = 4 / 3, invert, reveal, className, style, ...props }: DitheredImageProps) {
  const host = React.useRef<HTMLSpanElement>(null)
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const [plain, setPlain] = React.useState(false)
  React.useEffect(() => {
    const [el, c] = [host.current!, canvas.current!]
    const img = new Image()
    img.crossOrigin = "anonymous"
    let ready = false
    const draw = () => {
      if (!ready || !el.clientWidth) return
      const [w, h] = [Math.max(1, Math.round(el.clientWidth / dot)), Math.max(1, Math.round(el.clientHeight / dot))]
      Object.assign(c, { width: w, height: h })
      const g = c.getContext("2d", { willReadFrequently: true })!
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight)
      g.drawImage(img, (w - img.naturalWidth * s) / 2, (h - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s)
      try {
        const p = g.getImageData(0, 0, w, h).data
        const light = Float32Array.from({ length: w * h }, (_, i) => (0.2126 * p[i * 4] + 0.7152 * p[i * 4 + 1] + 0.0722 * p[i * 4 + 2]) / 255)
        const sorted = [...light].sort((a, b) => a - b)
        // Flat pictures are stretched, or they would come out as an even grey.
        const [lo, hi] = [sorted[Math.floor(sorted.length * 0.02)], sorted[Math.floor(sorted.length * 0.98)]]
        g.clearRect(0, 0, w, h)
        g.fillStyle = getComputedStyle(el).color
        for (let i = 0; i < light.length; i++) {
          const v = Math.max(0, Math.min(1, (light[i] - lo) / Math.max(0.05, hi - lo)))
          const [x, y] = [i % w, Math.floor(i / w)]
          if ((invert ? v : 1 - v) > BAYER[(y % 8) * 8 + (x % 8)]) g.fillRect(x, y, 1, 1)
        }
      } catch {
        // The picture's server does not let pages read it. Then it is shown as it is.
        setPlain(true)
      }
    }
    img.onload = () => ((ready = true), draw())
    img.onerror = () => setPlain(true)
    img.src = src
    const size = new ResizeObserver(draw)
    size.observe(el)
    const theme = new MutationObserver(() => requestAnimationFrame(draw))
    theme.observe(document.documentElement, { attributeFilter: ["class", "data-theme"] })
    return () => (size.disconnect(), theme.disconnect())
  }, [src, dot, invert])
  return (
    <span ref={host} role={alt ? "img" : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true} data-slot="dithered-image" style={{ aspectRatio: ratio, ...style }} className={cn("group/dots relative block w-full overflow-hidden", className)} {...props}>
      <canvas ref={canvas} className="absolute inset-0 size-full [image-rendering:pixelated] forced-color-adjust-none" />
      {(plain || reveal) && <img src={src} alt="" className={cn("absolute inset-0 size-full object-cover", !plain && "opacity-0 transition-opacity duration-200 group-hover/dots:opacity-100")} />}
    </span>
  )
}
