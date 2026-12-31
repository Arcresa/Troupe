"use client"

import * as React from "react"
import { useSteps } from "@/hooks/troupe/use-steps"
import { BAYER } from "@/lib/troupe/dither"
import { cn } from "@/lib/utils"

export interface DitherFieldProps extends React.ComponentProps<"div"> {
  /** Width of one dot in pixels. */
  dot?: number
  /** Where the dots gather. */
  from?: "corners" | "bottom" | "top" | "end"
  /** How full it gets at its fullest, from 0 to 1. */
  strength?: number
  /** Lets the edge of the field drift slowly. */
  live?: boolean
}

/** A field of square dots that thins out across a surface. Takes the text colour. Use it where another kit would use a gradient. */
export function DitherField({ dot = 4, from = "corners", strength = 0.6, live, className, ...props }: DitherFieldProps) {
  const host = React.useRef<HTMLDivElement>(null)
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const [size, setSize] = React.useState<[number, number]>([0, 0])
  React.useEffect(() => {
    const watch = new ResizeObserver(([e]) => setSize([Math.ceil(e.contentRect.width / dot), Math.ceil(e.contentRect.height / dot)]))
    watch.observe(host.current!)
    return () => watch.disconnect()
  }, [dot])
  const field = React.useMemo(() => {
    const [w, h] = size
    const out = new Float32Array(w * h)
    for (let v = 0; v < h; v++)
      for (let u = 0; u < w; u++) {
        const [x, y] = [u / w, v / h]
        const far = from === "corners" ? (Math.hypot(x * 2 - 1, y * 2 - 1) / Math.SQRT2 - 0.55) / 0.45 : from === "bottom" ? (y - 0.35) / 0.65 : from === "top" ? (0.65 - y) / 0.65 : (x - 0.42) / 0.58
        out[v * w + u] = Math.max(0, far) * strength
      }
    return out
  }, [size, from, strength])
  useSteps(
    host,
    (still, now) => {
      const [w, h] = size
      const context = canvas.current?.getContext("2d")
      if (!context || !w || !h) return 0
      // The canvas understands any colour the page does, so the text colour needs no parsing.
      context.clearRect(0, 0, w, h)
      context.fillStyle = getComputedStyle(host.current!).color
      const phase = live && !still ? now / 1400 : 0
      for (let v = 0; v < h; v++) {
        const row = (v % 8) * 8
        for (let u = 0; u < w; u++) {
          const f = field[v * w + u]
          if (f && f + 0.07 * Math.sin(u / 17 + phase) * Math.sin(v / 13 - phase * 0.7) > BAYER[row + (u % 8)]) context.fillRect(u, v, 1, 1)
        }
      }
      return live && !still ? 160 : 0
    },
    [field, live]
  )
  return (
    <div ref={host} aria-hidden data-slot="dither-field" className={cn("pointer-events-none absolute inset-0 overflow-hidden forced-colors:hidden", className)} {...props}>
      <canvas ref={canvas} width={size[0] || 1} height={size[1] || 1} className="block [image-rendering:pixelated]" style={{ width: size[0] * dot, height: size[1] * dot }} />
    </div>
  )
}
