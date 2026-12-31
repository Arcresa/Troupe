"use client"

import * as React from "react"
import { avatarVolume, resolveRecipe } from "@/lib/troupe/avatar-engine"
import { extentOf, mosaic, render, toColour, toLevels, toPixels, type Volume, volumeFrom } from "@/lib/troupe/dither"
import { useSteps } from "@/hooks/troupe/use-steps"
import { cn } from "@/lib/utils"

/** A form code, or your own building: how tall it is at each point of a site from -1 to 1. */
export type Massing = string | ((x: number, y: number) => number)

const kept = new WeakMap<Exclude<Massing, string>, Volume>()

function volumeOf(massing: Massing): Volume {
  if (typeof massing === "string") return avatarVolume(resolveRecipe(massing), 104)
  let v = kept.get(massing)
  if (!v) kept.set(massing, (v = volumeFrom(104, massing)))
  return v
}

export interface MassingModelProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** A form code, or a function that says how tall your building is at each point, from -1 to 1. */
  massing: Massing
  /** What the model shows, for people who can't see it. */
  label: string
  /** Time of day from 6 to 18. Moves the sun and the shadows. */
  hour?: number
  /** Turn in degrees. */
  turn?: number
  /** Turns slowly by itself, in steps. */
  spin?: boolean
  /** How much of the building stands, from 0 to 1. Use it as progress. */
  standing?: number
  /** Cuts the building along a line from -1 (the back) to 1 (the front) and takes away what stands before it. */
  cut?: number
  /** Show the plot around the building, so shadows have somewhere to fall. */
  site?: boolean
  /** Cells across. More cells, finer drawing. */
  cells?: number
}

/** A building as a dithered model on a black table. Takes its colours from the agent in scope. */
export function MassingModel({ massing, label, hour = 14.5, turn = 0, spin, standing = 1, cut, site = true, cells = 120, className, ...props }: MassingModelProps) {
  const host = React.useRef<HTMLDivElement>(null)
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const rows = Math.round(cells * 0.78)
  const last = React.useRef<{ massing: Massing; levels: Uint8Array; step: number } | null>(null)
  const angle = React.useRef(0)
  useSteps(
    host,
    (still) => {
      const context = canvas.current?.getContext("2d")
      if (!context || !host.current) return 0
      const whole = volumeOf(massing)
      const [reach, peak] = extentOf(whole)
      const volume = standing < 1 ? { size: whole.size, heights: whole.heights.map((h) => (h ? Math.min(h, Math.max(0.03, Math.round(standing * peak * 24) / 24)) : 0)) } : { ...whole }
      if (cut !== undefined) {
        const edge = ((cut + 1) / 2) * volume.size
        volume.heights = volume.heights.map((h, k) => (Math.floor(k / volume.size) > edge ? 0 : h))
      }
      if (spin && !still) angle.current = (angle.current + 4) % 360
      const levels = toLevels(render(volume, cells, rows, { hour, turn: turn + angle.current, site, lines: true, fit: [site ? 1.36 : reach, peak] }), 3)
      const css = getComputedStyle(host.current)
      const colours = ["--tone-shade", "--tone-body", "--tone-tile"].map((name, i) => toColour(css.getPropertyValue(name).trim() || ["#6b6b66", "#a5a59d", "#f3f1ec"][i]))
      const before = last.current
      let show = levels
      let next = spin && !still ? 110 : 0
      if (before && before.massing !== massing && !still) {
        // Another building comes in through a mosaic.
        const blocks = [3, 6, 12, -12, -6, -3]
        const b = blocks[before.step]
        show = mosaic(b > 0 && before.levels.length === levels.length ? before.levels : levels, cells, rows, Math.abs(b))
        next = 55
        if (++before.step >= blocks.length) last.current = { massing, levels, step: 0 }
      } else last.current = { massing, levels, step: 0 }
      context.putImageData(new ImageData(toPixels(show, colours), cells, rows), 0, 0)
      return next
    },
    [massing, hour, turn, spin, standing, cut, site, cells]
  )
  return (
    <div ref={host} role="img" aria-label={label} data-slot="massing-model" className={cn("overflow-hidden bg-[#0e0e0d]", className)} {...props}>
      <canvas ref={canvas} width={cells} height={rows} className="mx-auto block w-full forced-color-adjust-none [image-rendering:pixelated]" />
    </div>
  )
}
