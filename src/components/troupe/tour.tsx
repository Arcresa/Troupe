"use client"

import * as React from "react"
import { Popover as P } from "radix-ui"
import { usePortal } from "@/components/troupe/portal-scope"
import { Button } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface TourStop {
  /** Finds the thing on the page: "#composer". Without it, or when it isn't there, the note stands in the middle. */
  target?: string
  title: string
  text: string
  side?: "top" | "right" | "bottom" | "left"
}
export interface TourProps {
  stops: TourStop[]
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Called when someone went all the way. */
  onFinish?: () => void
}
/** Walks someone past a few things, one at a time, with the selection frame round each. Only ever start it when they ask. */
export function Tour({ stops, open, onOpenChange, onFinish }: TourProps) {
  const portal = usePortal()
  const [at, setAt] = React.useState(0)
  const [box, setBox] = React.useState<DOMRect | null>(null)
  const heading = React.useRef<HTMLHeadingElement>(null)
  const stop = stops[at]
  // There is no trigger that Radix knows of, so the way back is remembered here.
  const from = React.useRef<HTMLElement | null>(null)
  const was = React.useRef(false)
  if (open && !was.current && typeof document !== "undefined") from.current = document.activeElement as HTMLElement | null
  React.useEffect(() => {
    if (open) setAt(0)
    else if (was.current && from.current?.isConnected) from.current.focus()
    was.current = open
  }, [open])
  React.useEffect(() => {
    if (!open || !stop) return
    const el = stop.target ? document.querySelector<HTMLElement>(stop.target) : null
    el?.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" })
    const see = () => setBox(el ? el.getBoundingClientRect() : null)
    see()
    heading.current?.focus({ preventScroll: true })
    window.addEventListener("resize", see)
    window.addEventListener("scroll", see, true)
    return () => (window.removeEventListener("resize", see), window.removeEventListener("scroll", see, true))
  }, [open, stop])
  const place = React.useMemo(() => ({ current: { getBoundingClientRect: () => box ?? new DOMRect(innerWidth / 2, innerHeight / 3, 0, 0) } }), [box])
  if (!stop) return null
  const last = at === stops.length - 1
  return (
    <P.Root open={open} onOpenChange={onOpenChange}>
      <P.Anchor virtualRef={place} />
      <P.Portal container={portal}>
        <P.Content key={at} data-slot="tour" side={stop.side ?? "bottom"} sideOffset={16} collisionBoundary={portal} collisionPadding={12} aria-label={`${stop.title}. Stop ${at + 1} of ${stops.length}`} onOpenAutoFocus={(e) => (e.preventDefault(), heading.current?.focus({ preventScroll: true }))} onCloseAutoFocus={(e) => e.preventDefault()} onInteractOutside={(e) => e.preventDefault()} className="tp-float z-50 grid w-80 max-w-[calc(100vw-1.5rem)] gap-3 rounded-lg bg-popover p-4 text-sm text-popover-foreground shadow-float outline-none [--tp-origin:var(--radix-popover-content-transform-origin)]">
          <div className="grid gap-1.5"><h2 ref={heading} tabIndex={-1} className="font-heading text-lg font-semibold outline-none">{stop.title}</h2><p>{stop.text}</p></div>
          <div className="flex items-center gap-2">
            <span aria-hidden className="me-auto flex gap-1">{stops.map((_, i) => <span key={i} className={cn("h-1.5 w-3", i === at ? "bg-foreground" : "bg-input [mask:var(--tp-dots-2)]")} />)}</span>
            <Button size="sm" variant="ghost" onClick={() => (at ? setAt(at - 1) : onOpenChange(false))}>{at ? "Back" : "Not now"}</Button>
            <Button size="sm" onClick={() => (last ? (onOpenChange(false), onFinish?.()) : setAt(at + 1))}>{last ? "Done" : "Next"}</Button>
          </div>
        </P.Content>
      </P.Portal>
      {open && box && <P.Portal container={portal}><div aria-hidden className="tp-frame pointer-events-none fixed z-40 transition-[left,top,width,height] duration-300 ease-(--tp-out) [--tp-frame:var(--ring)] motion-reduce:transition-none" style={{ position: "fixed", left: box.left - 6, top: box.top - 6, width: box.width + 12, height: box.height + 12 }} /></P.Portal>}
    </P.Root>
  )
}
