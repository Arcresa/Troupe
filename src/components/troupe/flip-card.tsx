"use client"

import * as React from "react"
import { RefreshCw } from "lucide-react"
import { IconButton } from "@/components/troupe/icon-button"
import { cn } from "@/lib/utils"

export interface FlipCardProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Names the card. */
  label: string
  /** The side that is seen first. */
  front: React.ReactNode
  /** The other side. It is as large as the front. */
  back: React.ReactNode
  /** Whether the back is shown, when you keep that yourself. */
  flipped?: boolean
  /** Begins with the back. */
  defaultFlipped?: boolean
  /** Called when it has been turned. */
  onFlippedChange?: (flipped: boolean) => void
  /** Which way it turns. */
  axis?: "sideways" | "upwards"
}

/** A card with something on its back. The side that is away can't be reached. */
export function FlipCard({ label, front, back, flipped, defaultFlipped = false, onFlippedChange, axis = "sideways", className, ...props }: FlipCardProps) {
  const [own, setOwn] = React.useState(defaultFlipped)
  const on = flipped ?? own
  const turn = axis === "sideways" ? "rotateY(180deg)" : "rotateX(180deg)"
  const side = "col-start-1 row-start-1 min-w-0 overflow-hidden rounded-lg border border-border bg-card text-card-foreground [backface-visibility:hidden] transition-opacity motion-reduce:duration-200"
  return (
    <div role="group" aria-label={`${label}, ${on ? "back" : "front"}`} data-slot="flip-card" className={cn("relative [perspective:1400px]", className)} {...props}>
      <div className="grid size-full transition-transform duration-600 ease-(--tp-out) [transform-style:preserve-3d] motion-reduce:transition-none" style={{ transform: on ? turn : undefined }}>
        <div inert={on} className={side}>{front}</div>
        <div inert={!on} className={side} style={{ transform: turn }}>{back}</div>
      </div>
      <IconButton label={on ? "Show the front" : "Show the back"} variant="outline" aria-pressed={on} onClick={() => (setOwn(!on), onFlippedChange?.(!on))} className="absolute end-3 top-3 z-10 bg-background"><RefreshCw aria-hidden className={cn("transition-[rotate] duration-600 ease-(--tp-out) motion-reduce:transition-none", on && "rotate-180")} /></IconButton>
    </div>
  )
}
