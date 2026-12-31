"use client"

import * as React from "react"
import { Plus } from "lucide-react"
import { Button, focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface SpeedDialProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  /** Names the button: "Add something". */
  label: string
  /** Three to six things. The first is the nearest. */
  actions: { id: string; label: string; icon: React.ReactNode }[]
  /** Called with the id of the one that was pressed. */
  onSelect: (id: string) => void
  /** Which way they come out. */
  side?: "up" | "down" | "left" | "right"
  /** Shows their names without pointing at them. */
  names?: boolean
  /** Begins with everything out. */
  defaultOpen?: boolean
}
const WAY = { up: "bottom-full flex-col-reverse pb-3", down: "top-full flex-col pt-3", left: "end-full flex-row-reverse pe-3", right: "start-full ps-3" }

/** One round button with a few more behind it. */
export function SpeedDial({ label, actions, onSelect, side = "up", names = true, defaultOpen = false, className, ...props }: SpeedDialProps) {
  const [open, setOpen] = React.useState(defaultOpen)
  const host = React.useRef<HTMLDivElement>(null)
  const id = React.useId()
  const main = () => host.current?.querySelector<HTMLElement>("[aria-expanded]")
  React.useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => !host.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener("pointerdown", away)
    return () => document.removeEventListener("pointerdown", away)
  }, [open])
  const upright = side === "up" || side === "down"
  const move = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && open) return (e.stopPropagation(), setOpen(false), main()?.focus())
    const by = { ArrowUp: side === "up" ? 1 : -1, ArrowDown: side === "down" ? 1 : -1, ArrowLeft: side === "left" ? 1 : -1, ArrowRight: side === "right" ? 1 : -1 }[e.key]
    if (!open || by === undefined || (e.key === "ArrowUp" || e.key === "ArrowDown") !== upright) return
    e.preventDefault()
    const all = [main()!, ...host.current!.querySelectorAll<HTMLElement>("[data-dial]")]
    all[Math.max(0, Math.min(all.length - 1, all.indexOf(document.activeElement as HTMLElement) + by))]?.focus()
  }
  return (
    <div ref={host} data-slot="speed-dial" className={cn("relative w-fit", className)} onKeyDown={move} {...props}>
      <Button variant="bare" aria-label={label} aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen(!open)} className={cn("tp-press grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-float", focusRing)}><Plus aria-hidden className={cn("size-6 transition-[rotate] duration-200 ease-(--tp-out) motion-reduce:transition-none", open && "rotate-45")} /></Button>
      {open && (
        <ul id={id} role="list" aria-label={label} className={cn("absolute z-20 flex gap-2.5", upright ? "start-1/2 w-11 -translate-x-1/2 rtl:translate-x-1/2" : "top-1/2 -translate-y-1/2", WAY[side])}>
          {actions.map((a, i) => (
            <li key={a.id} className="tp-land group/dial relative" style={{ animationDelay: `${i * 35}ms` }}>
              <Button variant="bare" data-dial="" aria-label={a.label} onClick={() => (onSelect(a.id), setOpen(false), main()?.focus())} className={cn("tp-press grid size-11 place-items-center rounded-full border border-border bg-popover text-popover-foreground shadow-float hover:bg-muted [&_svg]:size-5", focusRing)}>{a.icon}</Button>
              <span aria-hidden className={cn("pointer-events-none absolute bg-primary px-2 py-1 text-[13px] whitespace-nowrap text-primary-foreground transition-opacity", upright ? "end-full top-1/2 me-2.5 -translate-y-1/2" : "bottom-full start-1/2 mb-2 -translate-x-1/2 rtl:translate-x-1/2", (!names || !upright) && "opacity-0 group-focus-within/dial:opacity-100 group-hover/dial:opacity-100")}>{a.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
