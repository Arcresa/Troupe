"use client"

import * as React from "react"
import { isStill } from "@/hooks/troupe/use-steps"
import { cn } from "@/lib/utils"

export interface ScrollSceneProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** What stands still while people scroll. Gets how far they are, from 0 to 1, and a way to go somewhere. */
  children: (at: number, go: (at: number, slowly?: boolean) => void) => React.ReactNode
  /** How long it stands still, in screens. */
  length?: number
  /** The element that scrolls. The page itself when left out. */
  scroller?: React.RefObject<HTMLElement | null>
  /** With less motion it changes in this many steps instead of gliding. */
  steps?: number
  /** For the part that stands still. */
  sceneClassName?: string
}
/** A scene that stands still while scrolling moves it on. Scrolling stays the reader's own: nothing is caught, and going back plays it back. */
export function ScrollScene({ children, length = 1.5, scroller, steps = 4, sceneClassName, className, style, ...props }: ScrollSceneProps) {
  const host = React.useRef<HTMLDivElement>(null)
  const [at, setAt] = React.useState(0)
  const [view, setView] = React.useState(0)
  React.useEffect(() => {
    const box = scroller?.current
    const from = box ?? window
    let frame = 0
    const look = () => {
      frame = 0
      const el = host.current
      if (!el) return
      const high = box ? box.clientHeight : innerHeight
      const r = el.getBoundingClientRect()
      const gone = (box ? box.getBoundingClientRect().top : 0) - r.top
      const p = Math.min(1, Math.max(0, gone / Math.max(1, r.height - high)))
      setAt(isStill() ? Math.round(p * steps) / steps : Math.round(p * 1000) / 1000)
    }
    const ask = () => void (frame ||= requestAnimationFrame(look))
    const size = new ResizeObserver(() => (setView(box ? box.clientHeight : innerHeight), ask()))
    size.observe(box ?? document.documentElement)
    from.addEventListener("scroll", ask, { passive: true })
    return () => (from.removeEventListener("scroll", ask), size.disconnect(), cancelAnimationFrame(frame))
  }, [scroller, steps])
  const go = (to: number, slowly = true) => {
    const [el, box] = [host.current, scroller?.current]
    if (!el) return
    const [r, high, top] = [el.getBoundingClientRect(), box ? box.clientHeight : innerHeight, box ? box.scrollTop - box.getBoundingClientRect().top : scrollY]
    ;(box ?? window).scrollTo({ top: r.top + top + (r.height - high) * to, behavior: slowly && !isStill() ? "smooth" : "instant" })
  }
  // Inside something that scrolls, a screen is as high as that. On a page it is the window without the browser's bars.
  const high = view && scroller ? `${view}px` : "100svh"
  return (
    <div ref={host} data-slot="scroll-scene" className={cn("relative", className)} style={{ ...style, height: `calc(${high} * ${1 + length})` }} {...props}>
      <div className={cn("sticky top-0 overflow-clip", sceneClassName)} style={{ height: high }}>{children(at, go)}</div>
    </div>
  )
}
