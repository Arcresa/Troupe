"use client"

import * as React from "react"
import { useSeen } from "@/hooks/troupe/use-seen"
import { cn } from "@/lib/utils"

const plainNumber = (n: number) => n.toLocaleString("en", { maximumFractionDigits: 2 })

export interface BarListProps extends React.ComponentProps<"ul"> {
  label: string
  items: { label: string; value: number; note?: string }[]
  format?: (n: number) => string
  /** The length of a full bar. The largest value when left out. */
  max?: number
}

/** Compare a handful of amounts. The numbers are written out, so the bars only help the eye. */
export function BarList({ label, items, format = plainNumber, max, className, ...props }: BarListProps) {
  const { ref, seen } = useSeen<HTMLUListElement>()
  const top = max ?? Math.max(...items.map((i) => i.value), 0)
  return (
    <ul ref={ref} role="list" aria-label={label} data-slot="bar-list" className={cn("grid min-w-0 gap-3 text-sm", className)} {...props}>
      {items.map((i, n) => (
        <li key={i.label} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1">
          <span className="wrap-anywhere">{i.label}{i.note && <span className="text-quiet"> {i.note}</span>}</span>
          <span className="font-medium tabular-nums">{format(i.value)}</span>
          <span aria-hidden className="relative col-span-2 h-2"><span className="absolute inset-0 bg-input/60 [mask:var(--tp-dots-1)]" /><span className={cn("absolute inset-y-0 start-0 bg-agent-ink transition-[width] duration-500 ease-[steps(8)] forced-colors:bg-[Highlight] motion-reduce:transition-none", seen ? "tp-grow-x" : "opacity-0")} style={{ "--i": n, width: `${top > 0 ? Math.min(100, Math.max(i.value > 0 ? 0.6 : 0, (i.value / top) * 100)) : 0}%` } as React.CSSProperties} /></span>
        </li>
      ))}
    </ul>
  )
}
