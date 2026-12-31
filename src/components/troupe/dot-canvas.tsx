"use client"

import * as React from "react"
import { mosaic, toColour, toPixels } from "@/lib/troupe/dither"
import { useSteps } from "@/hooks/troupe/use-steps"
import { cn } from "@/lib/utils"

export interface DotPicture {
  /** Cells across. */
  cells: number
  /** One number for each cell: 0 is the ground, 1 to 3 run from dark to light, 4 is the contrasting colour. */
  levels: Uint8Array
}
export interface DotCanvasProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Draws the picture. `time` is in seconds, and stands still unless `live` is set. */
  draw: (time: number) => DotPicture
  /** Anything that makes it another picture. When it changes, the new one comes in through a mosaic. */
  of: string
  /** What the picture shows. Leave it out when it is only there to be pretty. */
  label?: string
  /** Draws again ten times a second. */
  live?: boolean
  /** Milliseconds between two pictures. */
  pace?: number
}
const FALLBACK = ["#6b6b66", "#a5a59d", "#f3f1ec", "#ff7a5c"]
const BLOCKS = [3, 6, 12, -12, -6, -3]

/** A canvas of square dots in the colours of the agent in scope. It is what the pictures in this kit are drawn on. */
export function DotCanvas({ draw, of, label, live, pace = 110, className, ...props }: DotCanvasProps) {
  const host = React.useRef<HTMLDivElement>(null)
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const before = React.useRef<{ of: string; picture: DotPicture; step: number } | null>(null)
  const began = React.useRef<number | null>(null)
  useSteps(
    host,
    (still, now) => {
      const el = canvas.current
      if (!el || !host.current) return 0
      began.current ??= now
      const picture = draw(live && !still ? (now - began.current) / 1000 : 0)
      const { cells, levels } = picture
      const rows = levels.length / cells
      let [show, next] = [levels, live && !still ? pace : 0]
      const old = before.current
      if (old && old.of !== of && !still) {
        const block = BLOCKS[old.step]
        show = mosaic(block > 0 && old.picture.levels.length === levels.length ? old.picture.levels : levels, cells, rows, Math.abs(block))
        next = 50
        if (++old.step >= BLOCKS.length) before.current = { of, picture, step: 0 }
      } else before.current = { of, picture, step: 0 }
      if (el.width !== cells) el.width = cells
      if (el.height !== rows) el.height = rows
      const css = getComputedStyle(host.current)
      const colours = ["--tone-shade", "--tone-body", "--tone-tile", "--tone-pop"].map((name, i) => toColour(css.getPropertyValue(name).trim() || FALLBACK[i]))
      el.getContext("2d")?.putImageData(new ImageData(toPixels(show, colours), cells, rows), 0, 0)
      return next
    },
    [draw, of, live, pace]
  )
  return (
    <div ref={host} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} data-slot="dot-canvas" className={cn("overflow-hidden", className)} {...props}>
      <canvas ref={canvas} className="block h-auto w-full forced-color-adjust-none [image-rendering:pixelated]" />
    </div>
  )
}
