"use client"

import * as React from "react"
import { BAYER } from "@/lib/troupe/dither"
import { useSteps } from "@/hooks/troupe/use-steps"
import { cn } from "@/lib/utils"

export interface DotRippleProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Width of one dot in pixels. */
  dot?: number
  /** How full the field is when nobody touches it, from 0 to 1. */
  calm?: number
  /** How strongly it answers the pointer, from 0 to 1. */
  strength?: number
  /** How far a ring travels, in pixels. */
  reach?: number
}
interface Ring { x: number; y: number; at: number; force: number }

/** A surface of dots that answers the pointer like water. Put it in something `relative`; it covers it and lets presses through. */
export function DotRipple({ dot = 5, calm = 0.04, strength = 0.7, reach = 260, className, ...props }: DotRippleProps) {
  const host = React.useRef<HTMLDivElement>(null)
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const rings = React.useRef<Ring[]>([])
  const [size, setSize] = React.useState([0, 0])
  const [stir, setStir] = React.useState(0)
  React.useEffect(() => {
    const watch = new ResizeObserver(([e]) => setSize([Math.ceil(e.contentRect.width / dot), Math.ceil(e.contentRect.height / dot)]))
    watch.observe(host.current!)
    return () => watch.disconnect()
  }, [dot])
  React.useEffect(() => {
    // The surface under it hears the pointer, so nothing on it is ever covered.
    const under = host.current?.parentElement
    if (!under) return
    let last = [0, 0]
    const drop = (e: PointerEvent) => {
      const box = under.getBoundingClientRect()
      // The page may be drawn larger or smaller than it is laid out.
      const scale = under.offsetWidth / box.width || 1
      const [x, y] = [(e.clientX - box.left) * scale, (e.clientY - box.top) * scale]
      if (e.type === "pointermove" && Math.hypot(x - last[0], y - last[1]) < 42) return
      last = [x, y]
      const quiet = !rings.current.length
      rings.current = [...rings.current.slice(-11), { x: x / dot, y: y / dot, at: performance.now(), force: e.type === "pointerdown" ? 1.5 : 0.75 }]
      if (quiet) setStir((n) => n + 1)
    }
    under.addEventListener("pointermove", drop)
    under.addEventListener("pointerdown", drop)
    return () => (under.removeEventListener("pointermove", drop), under.removeEventListener("pointerdown", drop))
  }, [dot])
  useSteps(
    host,
    (still, now) => {
      const [w, h] = size
      const pen = canvas.current?.getContext("2d")
      if (!pen || !w || !h) return 0
      const far = reach / dot
      rings.current = still ? [] : rings.current.filter((r) => now - r.at < 1500)
      pen.clearRect(0, 0, w, h)
      pen.fillStyle = getComputedStyle(host.current!).color
      const live = rings.current.map((r) => { const age = (now - r.at) / 1500; return { ...r, edge: age * far, left: (1 - age) ** 1.5 * r.force * strength } })
      for (let v = 0; v < h; v++)
        for (let u = 0; u < w; u++) {
          let f = calm
          for (const r of live) {
            const off = Math.abs(Math.hypot(u - r.x, v - r.y) - r.edge)
            if (off < 7) f += Math.cos((off / 7) * 1.57) * r.left
          }
          if (f > BAYER[(v % 8) * 8 + (u % 8)]) pen.fillRect(u, v, 1, 1)
        }
      return live.length ? 60 : 0
    },
    [size, calm, strength, reach, stir]
  )
  return (
    <div ref={host} aria-hidden data-slot="dot-ripple" className={cn("pointer-events-none absolute inset-0 overflow-hidden forced-colors:hidden", className)} {...props}>
      <canvas ref={canvas} width={size[0] || 1} height={size[1] || 1} className="block [image-rendering:pixelated]" style={{ width: size[0] * dot, height: size[1] * dot }} />
    </div>
  )
}
