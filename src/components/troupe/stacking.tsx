"use client"

import * as React from "react"
import { ArrowDown, ArrowUp } from "lucide-react"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { Button, focusRing } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { cn } from "@/lib/utils"

export interface StackBlock { id: string; name: string; group: string; area: number; /** Which floor it is on. */ floor: string }
export interface StackingProps extends Omit<React.ComponentProps<"section">, "onChange"> {
  label?: string
  /** From the top floor down, each with the area it can hold. */
  floors: { id: string; name: string; capacity: number }[]
  blocks: StackBlock[]
  /** Lets people move a block to another floor. */
  onMove?: (id: string, floor: string) => void
  unit?: string
}
/** One hue, five fills. They differ in how dense their dots are, so they survive a black and white print. */
const DOTS = [null, "var(--tp-dots-3)", "var(--tp-dots-2)", "var(--tp-dots-1)", null]
/** What goes on which floor, drawn to scale. Choose a block, then move it up or down with the buttons. */
export function Stacking({ label = "Stacking", floors, blocks, onMove, unit = "m²", className, ...props }: StackingProps) {
  useAnnounce()
  const id = React.useId()
  const [at, setAt] = React.useState<string | null>(null)
  const groups = [...new Set(blocks.map((b) => b.group))]
  const on = (f: string) => blocks.filter((b) => b.floor === f)
  const sum = (f: string) => on(f).reduce((s, b) => s + b.area, 0)
  const widest = Math.max(1, ...floors.map((f) => Math.max(f.capacity, sum(f.id))))
  const now = blocks.find((b) => b.id === at)
  const move = (by: number) => {
    const i = floors.findIndex((f) => f.id === now!.floor)
    const to = floors[i + by]
    if (!to) return
    onMove!(now!.id, to.id)
    const left = to.capacity - sum(to.id) - now!.area
    announce(`${now!.name} is now on ${to.name}, ${left < 0 ? `${Math.round(-left)} ${unit} too many` : `${Math.round(left)} ${unit} left`}`)
  }
  const swatch = (group: string) => {
    const i = Math.min(groups.indexOf(group), 4)
    return <span aria-hidden className="absolute inset-0 bg-agent-soft">{i === 0 ? <span className="absolute inset-0 bg-agent-ink" /> : DOTS[i] && <span className="absolute inset-0 bg-agent-ink" style={{ maskImage: DOTS[i]! }} />}</span>
  }
  return (
    <section aria-labelledby={id} data-slot="stacking" className={cn("wrap-anywhere @container grid min-w-0 gap-4 text-sm", className)} {...props}>
      <header className="flex min-h-9 flex-wrap items-center justify-between gap-3">
        <h3 id={id} className="text-base font-semibold">{label}</h3>
        {onMove && (now ? <span className="flex items-center gap-1"><span className="text-quiet">{now.name}, {now.area.toLocaleString("en")} {unit}</span><IconButton variant="outline" label={`Move ${now.name} up`} aria-disabled={now.floor === floors[0].id} onClick={() => move(-1)}><ArrowUp /></IconButton><IconButton variant="outline" label={`Move ${now.name} down`} aria-disabled={now.floor === floors.at(-1)!.id} onClick={() => move(1)}><ArrowDown /></IconButton></span> : <span className="text-quiet">Choose a block to move it</span>)}
      </header>
      <ol role="list" aria-label="Floors, from the top down" className="grid gap-1.5">
        {floors.map((f) => {
          const used = sum(f.id)
          const over = used > f.capacity
          return (
            <li key={f.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 @xl:grid-cols-[5.5rem_minmax(0,1fr)_8.5rem]">
              <span className="font-medium">{f.name}</span>
              <span className={cn("text-end text-[13px] tabular-nums @xl:order-last", over ? "font-medium text-alarm" : "text-quiet")}>{over ? `${Math.round(used - f.capacity).toLocaleString("en")} ${unit} too many` : `${Math.round(f.capacity - used).toLocaleString("en")} ${unit} left`}</span>
              <div className="relative col-span-2 flex h-11 gap-0.5 border-b border-foreground @xl:col-span-1">
                <span aria-hidden className={cn("absolute inset-y-0 z-1 border-e-2 border-dashed", over ? "border-destructive" : "border-input")} style={{ insetInlineStart: 0, width: `${(f.capacity / widest) * 100}%`, pointerEvents: "none" }} />
                {on(f.id).map((b) => (
                  <Button variant="bare" key={b.id} disabled={!onMove} aria-pressed={onMove ? at === b.id : undefined} aria-label={`${b.name}, ${b.group}, ${b.area.toLocaleString("en")} ${unit}, on ${f.name}`} title={`${b.name}, ${b.area.toLocaleString("en")} ${unit}`} onClick={() => setAt(at === b.id ? null : b.id)} style={{ width: `calc(${(b.area / widest) * 100}% - 2px)` }} className={cn("relative h-full min-w-6 overflow-hidden text-start", at === b.id && "tp-frame overflow-visible", focusRing)}>
                    {swatch(b.group)}
                    <span className="absolute inset-x-1 bottom-1 truncate bg-background px-1 text-[12px] leading-4.5 text-foreground">{b.name}</span>
                  </Button>
                ))}
              </div>
            </li>
          )
        })}
      </ol>
      <ul role="list" aria-label="Key" className="flex flex-wrap gap-x-5 gap-y-1.5">{groups.map((g) => <li key={g} className="flex items-center gap-2"><span aria-hidden className="relative size-4 outline outline-border">{swatch(g)}</span>{g}</li>)}</ul>
    </section>
  )
}
