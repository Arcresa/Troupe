"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button, focusRing } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { cn } from "@/lib/utils"

export interface CarouselProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** Names the set: "Site photos". */
  label: string
  children: React.ReactNode
  /** How wide one slide is: "100%", "20rem". Narrower than the frame lets the next one peek in. */
  slideWidth?: string
}
/** A few things of one kind, one at a time. It scrolls the browser's own way, so a finger, a wheel and the arrow keys all work. */
export function Carousel({ label, children, slideWidth = "100%", className, ...props }: CarouselProps) {
  const track = React.useRef<HTMLDivElement>(null)
  const slides = React.Children.toArray(children)
  const [at, setAt] = React.useState(0)
  const [said, say] = React.useState("")
  const [ends, setEnds] = React.useState({ first: true, last: slides.length < 2 })
  const buttons = React.useRef<(HTMLButtonElement | null)[]>([])
  const aim = React.useRef<number | null>(null)
  const near = () => {
    const el = track.current!
    const mid = el.getBoundingClientRect().left + el.clientWidth / 2
    const far = [...el.children].map((c) => { const r = c.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - mid) })
    // At either end several slides can be in view. The one at the end counts.
    const [x, w] = [Math.abs(el.scrollLeft), el.scrollWidth - el.clientWidth]
    return x < 2 ? 0 : x > w - 2 ? far.length - 1 : far.indexOf(Math.min(...far))
  }
  React.useEffect(() => {
    const el = track.current!
    let frame = 0
    let rest: ReturnType<typeof setTimeout>
    const settle = () => {
      aim.current = null
      const n = near()
      setAt(n)
      setEnds((e) => {
        const next = { first: n === 0, last: n === el.children.length - 1 }
        // A button that switches off must not take the focus with it.
        const here = document.activeElement
        if (next.first && !e.first && here === buttons.current[0]) buttons.current[1]?.focus()
        if (next.last && !e.last && here === buttons.current[1]) buttons.current[0]?.focus()
        return next.first === e.first && next.last === e.last ? e : next
      })
      say((s) => { const t = `${n + 1} of ${el.children.length}`; return s === t ? s : t })
    }
    const native = "onscrollend" in window
    const scroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => aim.current === null && setAt(near()))
      if (!native) (clearTimeout(rest), (rest = setTimeout(settle, 120)))
    }
    el.addEventListener("scroll", scroll, { passive: true })
    if (native) el.addEventListener("scrollend", settle)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(rest)
      el.removeEventListener("scroll", scroll)
      el.removeEventListener("scrollend", settle)
    }
  }, [])
  const go = (to: number) => {
    const n = Math.max(0, Math.min(slides.length - 1, to))
    const el = track.current!
    const [s, t] = [el.children[n].getBoundingClientRect(), el.getBoundingClientRect()]
    aim.current = n
    setAt(n)
    el.scrollBy({ left: s.left + s.width / 2 - t.left - t.width / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })
  }
  const step = (by: number) => go((aim.current ?? at) + by)
  return (
    <section aria-roledescription="carousel" aria-label={label} data-slot="carousel" className={cn("grid min-w-0 gap-3", className)} {...props}>
      <div ref={track} tabIndex={0} role="group" aria-label={`${label}, slides`} className={cn("flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain [scrollbar-width:none]", focusRing)}>
        {slides.map((s, i) => <div key={i} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`} style={{ flexBasis: slideWidth }} className={cn("max-w-full min-w-0 shrink-0 snap-center transition-opacity duration-300", i !== at && "opacity-60")}>{s}</div>)}
      </div>
      <div className="flex items-center justify-between gap-3">
        <div role="group" aria-label="Choose a slide" className="flex min-w-0 flex-wrap">
          {slides.map((_, i) => <Button variant="bare" key={i} aria-label={`Go to slide ${i + 1}`} aria-current={i === at || undefined} onClick={() => go(i)} className={cn("group/dot grid h-6 min-w-6 place-items-center", focusRing)}><span className="h-1.5 w-1.5 bg-input transition-[width,background-color] duration-200 ease-(--tp-out) group-aria-[current]/dot:w-5 group-aria-[current]/dot:bg-foreground motion-reduce:transition-none forced-colors:group-aria-[current]/dot:bg-[Highlight]" /></Button>)}
        </div>
        <div className="flex">
          <IconButton ref={(b) => void (buttons.current[0] = b)} label="Slide before" disabled={ends.first} onClick={() => step(-1)}><ChevronLeft className="rtl:rotate-180" /></IconButton>
          <IconButton ref={(b) => void (buttons.current[1] = b)} label="Next slide" disabled={ends.last} onClick={() => step(1)}><ChevronRight className="rtl:rotate-180" /></IconButton>
        </div>
      </div>
      <p role="status" className="sr-only">{said}</p>
    </section>
  )
}
