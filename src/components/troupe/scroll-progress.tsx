"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface ScrollProgressProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Names it for screen readers. */
  label?: string
  /** The element that scrolls. The page itself when left out. */
  scroller?: React.RefObject<HTMLElement | null>
  /** A line, squares, or the share in percent. */
  look?: "line" | "dots" | "number"
}

/** How far down a long page somebody is. */
export function ScrollProgress({ label = "Read so far", scroller, look = "line", className, ...props }: ScrollProgressProps) {
  const [at, setAt] = React.useState(0)
  React.useEffect(() => {
    const box = scroller?.current
    const measure = () => {
      const [top, all] = box ? [box.scrollTop, box.scrollHeight - box.clientHeight] : [scrollY, document.documentElement.scrollHeight - innerHeight]
      setAt(all > 1 ? Math.round(Math.max(0, Math.min(1, top / all)) * 100) : 0)
    }
    measure()
    const on = box ?? window
    on.addEventListener("scroll", measure, { passive: true })
    window.addEventListener("resize", measure)
    return () => (on.removeEventListener("scroll", measure), window.removeEventListener("resize", measure))
  }, [scroller])
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={at} data-slot="scroll-progress" className={cn(look === "number" ? "inline-flex w-14 justify-center bg-foreground px-2 py-1 text-sm font-medium text-background tabular-nums" : look === "dots" ? "flex h-2.5 w-full gap-1" : "h-1 w-full bg-border", className)} {...props}>
      {look === "number" ? `${at}%` : look === "dots" ? Array.from({ length: 24 }, (_, i) => <span key={i} className={cn("h-full flex-1 transition-colors duration-100", i < Math.ceil((at / 100) * 24) ? "bg-foreground forced-colors:bg-[Highlight]" : "bg-border")} />) : <span className="block h-full origin-left bg-foreground rtl:origin-right forced-colors:bg-[Highlight]" style={{ transform: `scaleX(${at / 100})` }} />}
    </div>
  )
}
