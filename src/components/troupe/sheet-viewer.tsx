"use client"

import * as React from "react"
import { Maximize, Minus, Plus } from "lucide-react"
import { announce } from "@/hooks/troupe/use-announce"
import { IconButton } from "@/components/troupe/icon-button"
import { cn } from "@/lib/utils"

export interface SheetViewerProps extends React.ComponentProps<"div"> {
  /** Names the sheet. */
  label: string
  /** The drawing. It should fill the width it is given: an SVG, an image or a DrawingReview sheet. */
  children: React.ReactNode
  defaultZoom?: number
  /** The closest view, as a factor. */
  maxZoom?: number
  /** Tools for the bar at the lower edge. */
  tools?: React.ReactNode
}
/** Look closely at a drawing. It scrolls like any page, so touch, wheel, scrollbars and arrow keys all work; drag it with the mouse, or zoom with Ctrl and the wheel. */
export function SheetViewer({ label, children, defaultZoom = 1, maxZoom = 8, tools, className, ...props }: SheetViewerProps) {
  const pane = React.useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = React.useState(defaultZoom)
  const keep = React.useRef<{ x: number; y: number; px: number; py: number } | null>(null)
  const to = React.useCallback((next: number | ((z: number) => number), at?: { x: number; y: number }) => {
    const el = pane.current!
    // The point under the pointer, or the middle, stays where it is.
    const [px, py] = at ? [at.x, at.y] : [el.clientWidth / 2, el.clientHeight / 2]
    keep.current = { x: (Math.abs(el.scrollLeft) + px) / el.scrollWidth, y: (el.scrollTop + py) / el.scrollHeight, px, py }
    setZoom((z) => Math.min(maxZoom, Math.max(1, typeof next === "function" ? next(z) : next)))
  }, [maxZoom])
  React.useLayoutEffect(() => {
    const [el, k] = [pane.current, keep.current]
    if (!el || !k) return
    el.scrollTo({ left: k.x * el.scrollWidth - k.px, top: k.y * el.scrollHeight - k.py, behavior: "instant" })
    keep.current = null
  }, [zoom])
  React.useEffect(() => {
    const el = pane.current!
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const box = el.getBoundingClientRect()
      to((z) => z * Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) / 180), { x: e.clientX - box.left, y: e.clientY - box.top })
    }
    // React listens passively, and a passive listener can't stop the page from zooming.
    el.addEventListener("wheel", wheel, { passive: false })
    return () => el.removeEventListener("wheel", wheel)
  }, [to])
  const drag = React.useRef<{ x: number; y: number; left: number; top: number } | null>(null)
  const step = (f: number) => (to((z) => z * f), announce(`${Math.round(Math.min(maxZoom, Math.max(1, zoom * f)) * 100)} percent`))
  return (
    <div data-slot="sheet-viewer" className={cn("relative flex min-h-64 min-w-0 flex-col overflow-hidden border border-border bg-muted", className)} {...props}>
      <div
        ref={pane} dir="ltr" role="region" aria-label={`${label}, ${Math.round(zoom * 100)}%`} tabIndex={0}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget || e.ctrlKey || e.metaKey) return
          const act = { "+": () => step(1.4), "=": () => step(1.4), "-": () => step(1 / 1.4), "0": () => to(1) }[e.key]
          if (act) (e.preventDefault(), act())
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || e.button !== 0 || (e.target as HTMLElement).closest("button, a, input")) return
          drag.current = { x: e.clientX, y: e.clientY, left: e.currentTarget.scrollLeft, top: e.currentTarget.scrollTop }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => drag.current && e.currentTarget.scrollTo({ left: drag.current.left - e.clientX + drag.current.x, top: drag.current.top - e.clientY + drag.current.y, behavior: "instant" })}
        onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)}
        className={cn("min-h-0 flex-1 overflow-auto overscroll-x-contain outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring", zoom > 1 && "cursor-grab active:cursor-grabbing")}
      >
        <div style={{ width: `${zoom * 100}%` }}>{children}</div>
      </div>
      <div role="group" aria-label="View" className="flex flex-wrap items-center gap-1 border-t border-border bg-background p-1">
        <IconButton label="Zoom out" shortcut="-" aria-disabled={zoom <= 1} onClick={() => step(1 / 1.4)}><Minus /></IconButton>
        <span className="w-12 text-center text-[13px] tabular-nums">{Math.round(zoom * 100)}%</span>
        <IconButton label="Zoom in" shortcut="+" aria-disabled={zoom >= maxZoom} onClick={() => step(1.4)}><Plus /></IconButton>
        <IconButton label="Fit to width" shortcut="0" onClick={() => (to(1), announce("Fits the width"))}><Maximize /></IconButton>
        {tools && <span className="ms-auto flex flex-wrap items-center gap-1">{tools}</span>}
      </div>
    </div>
  )
}
