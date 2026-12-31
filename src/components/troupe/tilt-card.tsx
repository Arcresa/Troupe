"use client"

import * as React from "react"
import { isStill } from "@/hooks/troupe/use-steps"
import { cn } from "@/lib/utils"

export interface TiltCardProps extends React.ComponentProps<"div"> {
  /** Furthest it leans, in degrees. */
  lean?: number
  /** Lies above the card and moves more than it does: a name, a price, a form. */
  above?: React.ReactNode
  /** How far above, in pixels. */
  lift?: number
}

/** A card that leans towards the pointer, with something floating over it. It lies still without a mouse. */
export function TiltCard({ lean = 9, above, lift = 44, className, children, ...props }: TiltCardProps) {
  const card = React.useRef<HTMLDivElement>(null)
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || isStill()) return
    const b = e.currentTarget.getBoundingClientRect()
    const [x, y] = [(e.clientX - b.left) / b.width - 0.5, (e.clientY - b.top) / b.height - 0.5]
    // Whole degrees, so that it moves in small steps like everything else here.
    card.current!.style.transform = `rotateX(${Math.round(-y * 2 * lean)}deg) rotateY(${Math.round(x * 2 * lean)}deg)`
  }
  return (
    <div data-slot="tilt-card" onPointerMove={move} onPointerLeave={() => (card.current!.style.transform = "")} className={cn("group/tilt [perspective:900px]", className)} {...props}>
      <div ref={card} className="relative size-full transition-transform duration-200 ease-(--tp-out) [transform-style:preserve-3d] motion-reduce:transition-none">
        <div className="size-full overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-float">{children}</div>
        {above && <div className="absolute inset-0 transition-transform duration-300 ease-(--tp-out) group-hover/tilt:[transform:translateZ(var(--lift))] motion-reduce:transform-none!" style={{ "--lift": `${lift}px` } as React.CSSProperties}>{above}</div>}
      </div>
    </div>
  )
}
