"use client"

import * as React from "react"
import { toColour, toPixels } from "@/lib/troupe/dither"
import type { DotShape } from "@/lib/troupe/dot-shapes"
import { useSteps } from "@/hooks/troupe/use-steps"
import { cn } from "@/lib/utils"

export interface DotMorphProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The pictures it goes through. All of them need the same number of cells and rows. */
  pictures: DotShape[]
  /** Where it is: 0 is the first picture, 1 the second, 1.5 half way to the third. */
  at: number
  /** What there is to see. Leave it out when words beside it say the same. */
  label?: string
  /** How far the dots fly apart on their way, from 0 to 1. */
  loose?: number
}
const FALLBACK = ["#6b6b66", "#a5a59d", "#f3f1ec", "#ff7a5c"]
/** Neighbours stay neighbours: both halves of the place are woven into one number. */
const weave = (x: number, y: number) => {
  let v = 0
  for (let b = 0; b < 9; b++) v |= (((x >> b) & 1) << (2 * b)) | (((y >> b) & 1) << (2 * b + 1))
  return v
}
/** Sorting some thousand dots is only worth doing once for each picture. */
const known = new WeakMap<Uint8Array, Uint32Array>()
function placesOf({ cells, levels }: DotShape) {
  const before = known.get(levels)
  if (before) return before
  const lit: number[] = []
  levels.forEach((v, k) => v && lit.push(k))
  const places = Uint32Array.from(lit.map((k) => [weave(k % cells, Math.floor(k / cells)), k]).sort((a, b) => a[0] - b[0]).map(([, k]) => k))
  known.set(levels, places)
  return places
}
const noise = (k: number) => { const n = Math.sin(k * 127.1) * 43758.5453; return n - Math.floor(n) }
const soft = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/** One set of dots that becomes one picture after another. No dot is lost: they only find a new place. Tie `at` to scrolling, to a slider or to time. */
export function DotMorph({ pictures, at, label, loose = 0.5, className, ...props }: DotMorphProps) {
  const host = React.useRef<HTMLDivElement>(null)
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const { cells } = pictures[0]
  const rows = pictures[0].levels.length / cells
  const { places, count } = React.useMemo(() => {
    const places = pictures.map(placesOf)
    return { places, count: Math.max(...places.map((p) => p.length)) }
  }, [pictures])
  useSteps(
    host,
    (still) => {
      const c = canvas.current?.getContext("2d")
      if (!c || !host.current) return 0
      const now = Math.min(pictures.length - 1, Math.max(0, still ? Math.round(at) : at))
      const i = Math.min(pictures.length - 2, Math.floor(now))
      const f = pictures.length > 1 ? now - i : 0
      let levels = pictures[f > 0.5 ? i + 1 : Math.max(0, i)].levels
      if (f > 0.002 && f < 0.998 && places[i].length && places[i + 1].length) {
        levels = new Uint8Array(cells * rows)
        const [from, to, a, b] = [places[i], places[i + 1], pictures[i].levels, pictures[i + 1].levels]
        for (let k = 0; k < count; k++) {
          const [p, q] = [from[Math.floor((k * from.length) / count)], to[Math.floor((k * to.length) / count)]]
          const luck = noise(k)
          const t = soft(Math.min(1, Math.max(0, f * 1.5 - luck * 0.5)))
          const away = Math.sin(t * Math.PI) * loose * cells * 0.16
          const turn = luck * Math.PI * 2
          const x = Math.round((p % cells) + ((q % cells) - (p % cells)) * t + Math.cos(turn) * away)
          const y = Math.round(Math.floor(p / cells) + (Math.floor(q / cells) - Math.floor(p / cells)) * t + Math.sin(turn) * away)
          if (x >= 0 && y >= 0 && x < cells && y < rows) levels[y * cells + x] = t < 0.5 ? a[p] : b[q]
        }
      }
      const css = getComputedStyle(host.current)
      const colours = ["--tone-shade", "--tone-body", "--tone-tile", "--tone-pop"].map((name, n) => toColour(css.getPropertyValue(name).trim() || FALLBACK[n]))
      c.putImageData(new ImageData(toPixels(levels, colours), cells, rows), 0, 0)
      return 0
    },
    [pictures, places, count, at, loose]
  )
  return (
    <div ref={host} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} data-slot="dot-morph" className={cn("overflow-hidden", className)} {...props}>
      <canvas ref={canvas} width={cells} height={rows} className="block h-auto w-full forced-color-adjust-none [image-rendering:pixelated]" />
    </div>
  )
}
