"use client"

import * as React from "react"
import { type IllustrationName, illustrationLevels, levelsToSvg } from "@/lib/troupe/art"
import { resolveTone, toneVars } from "@/lib/troupe/tones"
import { useSeen } from "@/hooks/troupe/use-seen"
import { isStill } from "@/hooks/troupe/use-steps"
import { DotCanvas } from "@/components/troupe/dot-canvas"
import { cn } from "@/lib/utils"

export interface IllustrationProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** What lies on the table. */
  name: IllustrationName
  /** What it means here. Leave it out when the words beside it say the same. */
  label?: string
  /** Width in pixels. It is three quarters as tall. */
  size?: number
  /** One of the twelve colours, or a hex number. Taken from the agent in scope when left out. */
  tone?: string
  /** The black tile behind it, or none for a dark surface of your own. */
  frame?: "tile" | "none"
  /** Rises from the table when it is first seen. */
  rise?: boolean
  /** Time of day from 6 to 18. Moves the light. */
  hour?: number
}

/** A small object for an empty page, a finished job or a mistake. Sixteen of them, all lit by the same lamp. */
export function Illustration({ name, label, size = 200, tone, frame = "tile", rise, hour = 10, className, style, ...props }: IllustrationProps) {
  const { ref, seen } = useSeen<HTMLSpanElement>("0px")
  const [up, setUp] = React.useState(rise ? 0 : 1)
  React.useEffect(() => {
    if (!rise || !seen) return setUp(rise ? 0 : 1)
    if (isStill()) return setUp(1)
    let n = 0
    const t = setInterval(() => (setUp(Math.min(1, ++n / 10)), n >= 10 && clearInterval(t)), 55)
    return () => clearInterval(t)
  }, [rise, seen, name])
  const cells = size <= 72 ? Math.round(size) : Math.min(128, Math.round(size / 2))
  const draw = React.useCallback(() => ({ cells, levels: illustrationLevels(name, cells, { standing: up, hour }) }), [name, cells, up, hour])
  return (
    <span ref={ref} data-slot="illustration" className={cn("inline-block max-w-full shrink-0", frame === "tile" && "bg-[#0e0e0d]", className)} style={{ width: size, ...(tone && toneVars(tone)), ...style } as React.CSSProperties} {...props}>
      <DotCanvas draw={draw} of={name} label={label} />
    </span>
  )
}
/** The same picture as an SVG file, for a mail, a slide or a README. */
export function illustrationToSvg(name: IllustrationName, { tone = "signal", cells = 104, ground = "#0e0e0d", title }: { tone?: string; cells?: number; ground?: string; title?: string } = {}) {
  const t = resolveTone(tone)
  return levelsToSvg(illustrationLevels(name, cells), cells, [t.shade, t.body, t.tile, t.pop], { ground, title })
}
