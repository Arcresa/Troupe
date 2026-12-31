"use client"

import * as React from "react"
import { toneVars, type ToneName, TONE_NAMES } from "@/lib/troupe/tones"
import { cn } from "@/lib/utils"

export interface DotWallPart {
  id: string
  label: string
  value: number
  /** One of the twelve colours, or a hex number. */
  tone?: string
}
export interface DotWallProps extends Omit<React.ComponentProps<"figure">, "children"> {
  /** Names it for screen readers: "Spent in December". */
  label: string
  /** What has been used, one part after another. */
  parts: DotWallPart[]
  /** All there is. What is left stays empty. */
  total: number
  /** What one dot stands for. */
  each?: number
  /** How a value is written. */
  format?: (n: number) => string
  /** The part that is looked at. The others step back. */
  value?: string | null
  /** Dots in one column. */
  high?: number
}
/** An amount as a wall of dots, one for each unit. People see at once how much is gone, and to whom. */
export function DotWall({ label, parts, total, each = 1, format = (n) => String(n), value, high = 10, className, ...props }: DotWallProps) {
  const all = Math.ceil(total / each)
  const wide = Math.ceil(all / high)
  let from = 0
  const runs = parts.map((p, i) => {
    const n = Math.min(all - from, Math.round(p.value / each))
    const run = { ...p, tone: p.tone ?? TONE_NAMES[(i * 5) % TONE_NAMES.length], from, n }
    from += n
    return run
  })
  // One path for each part, so that a wall of a thousand dots is still a handful of shapes.
  const path = (start: number, n: number, size: number) => Array.from({ length: n }, (_, k) => { const at = start + k; const o = (10 - size) / 2; return `M${Math.floor(at / high) * 10 + o} ${(at % high) * 10 + o}h${size}v${size}h-${size}z` }).join("")
  return (
    <figure data-slot="dot-wall" className={cn("min-w-0", className)} {...props}>
      <svg role="img" aria-label={`${label}: ${parts.map((p) => `${p.label} ${format(p.value)}`).join(", ")}. ${format(Math.max(0, total - parts.reduce((s, p) => s + p.value, 0)))} left of ${format(total)}`} viewBox={`0 0 ${wide * 10} ${high * 10}`} className="block h-auto w-full rtl:-scale-x-100" shapeRendering="crispEdges">
        {runs.map((r) => <path key={r.id} d={path(r.from, r.n, 7)} style={{ ...toneVars(r.tone as ToneName) } as React.CSSProperties} className={cn("fill-(--tone-body) transition-opacity duration-150", value && value !== r.id && "opacity-20")} />)}
        <path d={path(from, all - from, 3)} className="fill-input" />
      </svg>
    </figure>
  )
}
