"use client"

import * as React from "react"
import { Button, focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface TreemapProps extends Omit<React.ComponentProps<"figure">, "children" | "onSelect"> {
  /** Says what is drawn: "Rooms by floor area". */
  label: string
  /** In any order. The largest comes first. */
  parts: { id: string; label: string; value: number; /** Parts of one group look alike. */ group?: string }[]
  format?: (n: number) => string
  /** Width divided by height. */
  ratio?: number
  /** Makes every part a button. */
  onSelect?: (id: string) => void
}
type Box = { x: number; y: number; w: number; h: number }
const plainNumber = (n: number) => n.toLocaleString("en", { maximumFractionDigits: 1 })
/** Fills a field row by row, and begins a new row when the boxes would get too thin. */
function layout(values: number[], w: number, h: number): Box[] {
  const all = values.reduce((a, b) => a + b, 0) || 1
  const area = values.map((v) => (v / all) * w * h)
  const out: Box[] = []
  let [x, y, i] = [0, 0, 0]
  while (i < area.length) {
    const side = Math.min(w - x, h - y)
    const worst = (n: number) => { const row = area.slice(i, i + n); const sum = row.reduce((a, b) => a + b, 0); return Math.max(...row.map((a) => Math.max((side * side * a) / (sum * sum), (sum * sum) / (side * side * a)))) }
    let n = 1
    while (i + n < area.length && worst(n + 1) <= worst(n)) n++
    const row = area.slice(i, i + n)
    const deep = row.reduce((a, b) => a + b, 0) / side
    let along = 0
    const across = w - x >= h - y
    for (const a of row) { out.push(across ? { x, y: y + along, w: deep, h: a / deep } : { x: x + along, y, w: a / deep, h: deep }); along += a / deep }
    if (across) x += deep
    else y += deep
    i += n
  }
  return out
}
const LOOK = ["bg-agent-ink text-background dark:text-[#0e0e0d]", "bg-agent-soft text-foreground outline-1 -outline-offset-1 outline-agent-line", "bg-muted text-foreground outline-1 -outline-offset-1 outline-input", "bg-foreground text-background"]

/** Parts of a whole as fields of a plan: twice as much is twice as large. */
export function Treemap({ label, parts, format = plainNumber, ratio = 16 / 9, onSelect, className, ...props }: TreemapProps) {
  const sorted = [...parts].filter((p) => p.value > 0).sort((a, b) => b.value - a.value)
  const all = sorted.reduce((a, p) => a + p.value, 0)
  const groups = [...new Set(parts.map((p) => p.group ?? ""))]
  const boxes = layout(sorted.map((p) => p.value), 100 * ratio, 100)
  return (
    <figure data-slot="treemap" className={cn("min-w-0 text-sm", className)} {...props}>
      <figcaption className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"><span className="font-medium">{label}</span>{groups.length > 1 && <span className="flex flex-wrap gap-x-4 text-muted-foreground">{groups.map((g, i) => <span key={g} className="inline-flex items-center gap-1.5"><span aria-hidden className={cn("size-3", LOOK[i % 4])} />{g}</span>)}</span>}</figcaption>
      <ul role="list" className="relative" style={{ aspectRatio: ratio }}>
        {sorted.map((p, i) => {
          const b = boxes[i]
          const share = Math.round((p.value / all) * 100)
          // Words only where they fit. Everybody else gets them by pointing or listening.
          const [w, h] = [b.w / ratio, b.h]
          const inside = <span className="flex size-full flex-col justify-between overflow-hidden p-2.5 text-start"><span className={cn("truncate font-medium", (w < 11 || h < 13) && "sr-only")}>{p.label}</span><span className={cn("truncate tabular-nums", w > 26 && h > 34 ? "font-heading text-3xl font-semibold" : "text-[13px]", (w < 11 || h < 26) && "sr-only")}>{format(p.value)}</span><span className="sr-only">{p.group ? `, ${p.group}` : ""}, {share}%</span></span>
          return (
            <li key={p.id} title={`${p.label}: ${format(p.value)}`} className="tp-cascade absolute p-px" style={{ left: `${(b.x / (100 * ratio)) * 100}%`, top: `${b.y}%`, width: `${w}%`, height: `${h}%`, "--i": i } as React.CSSProperties}>
              {onSelect ? <Button variant="bare" onClick={() => onSelect(p.id)} className={cn("block size-full transition-opacity hover:opacity-80", LOOK[groups.indexOf(p.group ?? "") % 4], focusRing)}>{inside}</Button> : <div className={cn("size-full", LOOK[groups.indexOf(p.group ?? "") % 4])}>{inside}</div>}
            </li>
          )
        })}
      </ul>
    </figure>
  )
}
