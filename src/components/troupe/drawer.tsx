"use client"

import * as React from "react"
import { Dialog as D } from "radix-ui"
import { useReturnFocus } from "@/hooks/troupe/use-return-focus"
import { focusRing } from "@/components/troupe/button"
import { usePortal } from "@/components/troupe/portal-scope"
import { cn } from "@/lib/utils"

export const Drawer = D.Root
export const DrawerTrigger = D.Trigger
export const DrawerClose = D.Close

export interface DrawerContentProps extends Omit<React.ComponentProps<typeof D.Content>, "title"> {
  /** Required: names the drawer. */
  title: string
  description?: string
  /** Keeps the title for screen readers only. */
  hideTitle?: boolean
}
/** Tells when the drawer is really gone, after its last movement. */
function WhenGone({ then }: { then: () => void }) {
  const last = React.useRef(then)
  React.useEffect(() => void (last.current = then))
  React.useEffect(() => () => last.current(), [])
  return null
}
/** Comes up from the lower edge, near the thumb. Drag it down by its top to put it away, or press the handle. */
export function DrawerContent({ className, title, description, hideTitle, children, onCloseAutoFocus, style, ...props }: DrawerContentProps) {
  const { giveBack, remember } = useReturnFocus(onCloseAutoFocus)
  const handle = React.useRef<HTMLButtonElement>(null)
  const start = React.useRef<{ y: number; t: number; scale: number; height: number; moved: boolean } | null>(null)
  const [down, setDown] = React.useState(0)
  const [held, setHeld] = React.useState(false)
  // How far it was dragged belongs to this one opening. The next one starts at the edge again.
  const rest = () => ((start.current = null), setDown(0), setHeld(false))
  const release = (e: React.PointerEvent) => {
    const s = start.current
    if (!s || !held) return
    const by = (e.clientY - s.y) / s.scale
    setHeld(false)
    // Far enough, or fast enough.
    if (s.moved && (by > s.height * 0.35 || (by > 24 && by / Math.max(1, e.timeStamp - s.t) > 0.6))) {
      handle.current?.click()
      // Whoever holds it open may say no. Then it comes back up.
      setTimeout(() => setDown(0), 400)
    } else setDown(0)
    if (!s.moved) start.current = null
  }
  return (
    <D.Portal container={usePortal()}>
      <D.Overlay className="tp-scrim fixed inset-0 z-50 bg-black/40" />
      <D.Content
        data-slot="drawer" onCloseAutoFocus={giveBack} style={{ ...style, translate: down ? `0 ${down}px` : undefined }}
        className={cn("tp-sheet fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[88dvh] max-w-3xl flex-col rounded-t-xl bg-popover text-popover-foreground shadow-float outline-none [--tp-from:0_100%]", !held && "transition-[translate] duration-200 ease-(--tp-out) motion-reduce:transition-none", className)}
        {...(description ? {} : { "aria-describedby": undefined })} {...props}
      >
        {remember}
        <WhenGone then={rest} />
        <div
          className="shrink-0 cursor-grab touch-none select-none active:cursor-grabbing"
          onPointerDown={(e) => {
            if (e.button) return
            const all = e.currentTarget.parentElement!
            start.current = { y: e.clientY, t: e.timeStamp, scale: all.getBoundingClientRect().height / all.offsetHeight || 1, height: all.offsetHeight, moved: false }
            setHeld(true)
          }}
          onPointerMove={(e) => {
            const s = start.current
            if (!s || !held) return
            const by = (e.clientY - s.y) / s.scale
            // Only a real drag takes the pointer, so that a plain press still reaches the handle.
            if (!s.moved && Math.abs(by) > 4) (s.moved = true, e.currentTarget.setPointerCapture(e.pointerId))
            // Upwards it gives a little and no more.
            if (s.moved) setDown(by > 0 ? by : by / 6)
          }}
          onPointerUp={release} onPointerCancel={rest} onPointerLeave={(e) => start.current?.moved === false && !e.currentTarget.hasPointerCapture(e.pointerId) && rest()}
          // A short drag ends in a click as well. That is not a wish to close.
          onClickCapture={(e) => start.current?.moved && e.detail > 0 && (e.preventDefault(), e.stopPropagation(), (start.current = null))}
        >
          <D.Close ref={handle} aria-label={`Close ${title}`} className={cn("group mx-auto grid h-8 w-full cursor-[inherit] place-items-center", focusRing, "focus-visible:-outline-offset-2")}>
            <span className="h-1 w-10 bg-input transition-[width] duration-200 ease-(--tp-out) group-hover:w-16 motion-reduce:transition-none forced-colors:bg-[ButtonText]" />
          </D.Close>
          <div className={hideTitle ? "sr-only" : "grid gap-1 px-6 pt-1 pb-4"}>
            <D.Title className="font-heading text-xl font-semibold">{title}</D.Title>
            {description && <D.Description className="text-sm text-quiet">{description}</D.Description>}
          </div>
        </div>
        <div className="grid min-h-0 gap-4 overflow-y-auto px-6 pt-1 pb-6">{children}</div>
      </D.Content>
    </D.Portal>
  )
}
