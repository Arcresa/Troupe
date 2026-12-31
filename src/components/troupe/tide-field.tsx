"use client"

import * as React from "react"
import { paintTide, pool, tideColours, type TideShape } from "@/lib/troupe/tide"
import { toneVars } from "@/lib/troupe/tones"
import { useSteps } from "@/hooks/troupe/use-steps"
import { cn } from "@/lib/utils"

export interface TideFieldProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Where the colours stand: round the edges, in the middle, at one side, or all over. */
  shape?: TideShape
  /** How high they stand, from 0 to 1. Feed it a voice, or progress. */
  level?: number
  /** Width of one dot in pixels. */
  dot?: number
  /** One of the twelve colours, or a hex number. Taken from the agent in scope when left out. */
  tone?: string
  /** Moves. Without it the water lies still. */
  live?: boolean
  /** How fast it moves. 1 is calm. */
  speed?: number
}

/** Four neighbouring colours that drift over a surface in dots. For the moments when an agent thinks, listens or makes something. */
export function TideField({ shape = "edges", level = 0.7, dot = 4, tone, live = true, speed = 1, className, style, ...props }: TideFieldProps) {
  const host = React.useRef<HTMLDivElement>(null)
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const [size, setSize] = React.useState<[number, number]>([0, 0])
  // The level follows in small steps, so a loud word doesn't make it jump.
  const stands = React.useRef(level)
  React.useEffect(() => {
    const watch = new ResizeObserver(([e]) => setSize([Math.ceil(e.contentRect.width / dot), Math.ceil(e.contentRect.height / dot)]))
    watch.observe(host.current!)
    return () => watch.disconnect()
  }, [dot])
  useSteps(
    host,
    (still, now) => {
      const [w, h] = size
      if (!canvas.current || !host.current || !w || !h) return 0
      stands.current = still ? level : stands.current + (level - stands.current) * 0.4
      paintTide(canvas.current, pool(w, h, live && !still ? (now / 1000) * speed : 1.2, shape, Math.max(0, Math.min(1, stands.current))), tideColours(getComputedStyle(host.current)))
      return live && !still ? 90 : Math.abs(level - stands.current) > 0.01 ? 60 : 0
    },
    [size, shape, live, speed, level]
  )
  return (
    <div ref={host} aria-hidden data-slot="tide-field" className={cn("pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] forced-colors:hidden", className)} style={{ ...(tone && toneVars(tone)), ...style } as React.CSSProperties} {...props}>
      <canvas ref={canvas} width={1} height={1} className="block tp-tide-dots [image-rendering:pixelated]" style={{ width: size[0] * dot, height: size[1] * dot, "--tide-dot": `${dot}px` } as React.CSSProperties} />
    </div>
  )
}
