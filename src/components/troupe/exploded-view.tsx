"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface ExplodedLayer {
  id: string
  /** Written beside the layer while it is apart. */
  name: string
  content?: React.ReactNode
}
export interface ExplodedViewProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** From the ground up. All of them share one size, and lie exactly over each other when it is closed. */
  layers: ExplodedLayer[]
  /** What it shows. */
  label: string
  /** 0 lies flat, 1 is fully taken apart. */
  open?: number
  /** Distance between two layers in pixels, when it is open. */
  gap?: number
  /** Turns the drawing, in degrees. */
  turn?: number
  /** Width divided by height of one layer. */
  ratio?: number
}

/** How far it leans back, and how much room it leaves for the names. */
const TILT = 56
const SMALL = 0.66

/** Anything in layers, lifted apart as in an architect's drawing. Closed, it is a page like any other. */
export function ExplodedView({ layers, label, open = 1, gap = 64, turn = -38, ratio = 3 / 2, className, style, ...props }: ExplodedViewProps) {
  const apart = Math.max(0, Math.min(1, open))
  // Without perspective every corner can be worked out: the one furthest to the right is where a name begins.
  const [a, lean] = [(apart * turn * Math.PI) / 180, (apart * TILT * Math.PI) / 180]
  const corners = [[-50, -50 / ratio], [50, -50 / ratio], [50, 50 / ratio], [-50, 50 / ratio]].map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), (x * Math.sin(a) + y * Math.cos(a)) * Math.cos(lean)])
  const right = corners.reduce((m, c) => (c[0] > m[0] ? c : m))
  const scale = 1 - apart * (1 - SMALL)
  const rise = apart * (layers.length - 1) * gap * 0.42
  const move = "transition-transform duration-500 ease-(--tp-out) motion-reduce:transition-none"
  return (
    <div role="group" aria-label={label} data-slot="exploded-view" className={cn("@container relative mx-auto w-full max-w-xl", className)} style={{ aspectRatio: ratio, ...style }} {...props}>
      <div className={cn("absolute inset-0 [transform-style:preserve-3d]", move)} style={{ transform: `translate(${-13 * apart}%, ${rise * scale}px) scale(${scale}) rotateX(${apart * TILT}deg) rotateZ(${apart * turn}deg)` }}>
        {/* The lines that say what belongs over what. */}
        {["left-0 top-0", "right-0 top-0", "bottom-0 left-0", "bottom-0 right-0"].map((at) => <span key={at} aria-hidden className={cn("absolute w-px origin-top text-input transition-opacity duration-300 [background:repeating-linear-gradient(currentColor_0_4px,transparent_4px_8px)]", at.replace("bottom-0", "top-full"))} style={{ height: (layers.length - 1) * gap, transform: "rotateX(90deg)", opacity: apart > 0.6 ? 1 : 0 }} />)}
        {layers.map((l, i) => (
          // While it is apart it is a drawing. Its buttons wait until it lies flat again.
          <div key={l.id} inert={apart > 0.05} className={cn("absolute inset-0", i > 0 && !apart && "pointer-events-none [&>div>*]:pointer-events-auto", move)} style={{ transform: `translateZ(${i * gap * apart}px)` }}>
            <span aria-hidden className={cn("absolute inset-0 border border-dashed border-input transition-opacity duration-300", !apart && "opacity-0")} />
            <div className="absolute inset-0">{l.content}</div>
          </div>
        ))}
      </div>
      {layers.map((l, i) => (
        <span key={l.id} aria-hidden className={cn("absolute flex -translate-y-1/2 items-center gap-2 text-[13px] leading-none font-medium whitespace-nowrap transition-opacity duration-300", apart < 0.6 && "opacity-0")} style={{ left: `calc(50% + ${(right[0] * scale - 13 * apart).toFixed(2)}cqw)`, top: `calc(50% + ${(right[1] * scale).toFixed(2)}cqw + ${((rise - i * gap * apart * Math.sin(lean)) * scale).toFixed(1)}px)` }}>
          <span className="w-4 border-t border-foreground @sm:w-7" />{l.name}
        </span>
      ))}
      {apart > 0.05 && <p className="sr-only">Taken apart into {layers.length} layers, from the ground up: {layers.map((l) => l.name).join(", ")}.</p>}
    </div>
  )
}
