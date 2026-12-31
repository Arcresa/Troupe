import * as React from "react"
import { cn } from "@/lib/utils"

/** Each one is drawn on a square of 24, which meets itself on every side. */
const DRAWN = {
  grid: <path d="M0 .5h24M.5 0v24" />,
  dots: <path d="M10.5 12h3" strokeWidth="3" />,
  plus: <path d="M12 8.5v7M8.5 12h7M0 3.5V0h3.5M20.5 0H24v3.5M24 20.5V24h-3.5M3.5 24H0v-3.5" />,
  hatch: <path d="M-6 6 6-6M-6 18 18-6M-6 30 30-6M6 30 30 6M18 30 30 18" />,
  cross: <path d="M-6 6 6-6M-6 18 18-6M-6 30 30-6M6 30 30 6M18 30 30 18M18-6 30 6M6-6 30 18M-6-6 30 30M-6 6 18 30M-6 18 6 30" />,
  bricks: <path d="M0 .5h24M0 12.5h24M6.5.5v12M18.5 12.5V24" />,
  waves: <path d="M0 6c6-8 6 8 12 0s6 8 12 0M0 18c6-8 6 8 12 0s6 8 12 0" />,
  scales: <path d="M0 12a12 12 0 0 1 24 0M4 12a8 8 0 0 1 16 0M8 12a4 4 0 0 1 8 0M-12 24a12 12 0 0 1 24 0M12 24a12 12 0 0 1 24 0M-8 24a8 8 0 0 1 16 0M16 24a8 8 0 0 1 16 0M-4 24a4 4 0 0 1 8 0M20 24a4 4 0 0 1 8 0" />,
  zigzag: <path d="m0 8 6-6 6 6 6-6 6 6M0 20l6-6 6 6 6-6 6 6" />,
  parquet: <path d="M0 0h12v12H0zM12 12h12v12H12zM12 0v12M16 0v12M20 0v12M24 0v12M0 12v12M4 12v12M8 12v12M12 12v12M0 4h12M0 8h12M12 16h12M12 20h12" />,
  arcs: <path d="M12 0a12 12 0 0 1-12 12M24 12a12 12 0 0 0-12 12M6 0a6 6 0 0 1-6 6M24 18a6 6 0 0 0-6 6M18 0A18 18 0 0 1 0 18M24 6A18 18 0 0 0 6 24" />,
  steps: <path d="M0 0h6v6h6v6h6v6h6v6M12 0h6v6h6M0 12h6v6h6v6" />,
}
export type PatternName = keyof typeof DRAWN
export const PATTERNS = Object.keys(DRAWN) as PatternName[]

export interface PatternProps extends Omit<React.ComponentProps<"svg">, "children"> {
  /** Which one. */
  name?: PatternName
  /** Width of one repeat in pixels. */
  size?: number
  /** Width of the lines in pixels. */
  weight?: number
  /** Turns the whole pattern, in degrees. */
  angle?: number
  /** Thins it out towards one side, in dots. */
  fade?: "none" | "top" | "bottom"
}
const FADE = { top: "linear-gradient(to top, #000 30%, transparent)", bottom: "linear-gradient(to bottom, #000 30%, transparent)" }

/** A drawing-office pattern that covers whatever it lies in. Takes the text colour. */
export function Pattern({ name = "grid", size = 24, weight = 1, angle = 0, fade = "none", className, style, ...props }: PatternProps) {
  const id = React.useId()
  return (
    <svg aria-hidden data-slot="pattern" className={cn("pointer-events-none absolute inset-0 size-full text-border forced-colors:hidden", className)} style={{ ...(fade !== "none" && { maskImage: FADE[fade] }), ...style }} {...props}>
      <defs>
        <pattern id={id} width="24" height="24" patternUnits="userSpaceOnUse" patternTransform={`rotate(${angle}) scale(${size / 24})`} fill="none" stroke="currentColor" strokeWidth={(weight * 24) / size}>{DRAWN[name]}</pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
