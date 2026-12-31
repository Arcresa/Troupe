"use client"

import * as React from "react"
import { useSeen } from "@/hooks/troupe/use-seen"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { cn } from "@/lib/utils"

export type DataRow = Record<string, string | number | boolean | null | undefined>
export interface DataProfileProps extends Omit<React.ComponentProps<"figure">, "children"> {
  /** Names the data: "Survey of 48 rooms". */
  label: string
  /** One object for every row. */
  rows: DataRow[]
  /** Which columns, and in what order. All of them when left out. */
  columns?: string[]
  /** Better names for them. */
  names?: Record<string, string>
}
const write = (n: number) => n.toLocaleString("en", { maximumFractionDigits: Math.abs(n) < 10 ? 2 : 0 })
function read(rows: DataRow[], key: string) {
  const all = rows.map((r) => r[key])
  const there = all.filter((v) => v !== null && v !== undefined && v !== "")
  const missing = all.length - there.length
  const numbers = there.filter((v): v is number => typeof v === "number")
  if (there.length && numbers.length === there.length && new Set(numbers).size > 2) {
    const [lo, hi] = [Math.min(...numbers), Math.max(...numbers)]
    const bins = Array.from({ length: 12 }, () => 0)
    for (const v of numbers) bins[Math.min(11, Math.floor(((v - lo) / (hi - lo || 1)) * 12))]++
    const sorted = [...numbers].sort((a, b) => a - b)
    return { kind: "number" as const, missing, bins, lo, hi, middle: sorted[Math.floor(sorted.length / 2)], mean: numbers.reduce((a, b) => a + b, 0) / numbers.length }
  }
  const count = new Map<string, number>()
  for (const v of there) count.set(String(v === true ? "Yes" : v === false ? "No" : v), (count.get(String(v === true ? "Yes" : v === false ? "No" : v)) ?? 0) + 1)
  return { kind: "words" as const, missing, different: count.size, top: [...count].sort((a, b) => b[1] - a[1]).slice(0, 3), of: there.length }
}

/** What is inside a table, before anybody reads it: how each column is spread, what is most common, and what is missing. */
export function DataProfile({ label, rows, columns, names = {}, className, ...props }: DataProfileProps) {
  const { ref, seen } = useSeen<HTMLUListElement>()
  const keys = columns ?? [...new Set(rows.flatMap((r) => Object.keys(r)))]
  const all = React.useMemo(() => keys.map((k) => ({ key: k, ...read(rows, k) })), [rows, keys.join()]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <figure data-slot="data-profile" className={cn("min-w-0 overflow-hidden rounded-lg border border-border bg-card text-sm text-card-foreground", className)} {...props}>
      <figcaption className="flex min-h-11 items-center justify-between gap-3 border-b border-border px-4"><span className="truncate font-medium">{label}</span><span className="shrink-0 text-quiet tabular-nums">{rows.length.toLocaleString("en")} rows, {keys.length} columns</span></figcaption>
      <ScrollArea label={label} orientation="horizontal">
        <ul ref={ref} role="list" className="flex">
          {all.map((c) => (
            <li key={c.key} className="grid w-48 shrink-0 grow grid-rows-[auto_5rem_auto_auto] gap-2 border-e border-border p-4 last:border-e-0">
              <div><p className="truncate font-medium">{names[c.key] ?? c.key}</p><p className="text-[13px] text-quiet">{c.kind === "number" ? "Numbers" : `${c.different} different`}</p></div>
              {c.kind === "number" ? (
                <div role="img" aria-label={`Spread from ${write(c.lo)} to ${write(c.hi)}`} className="flex items-end gap-px border-b border-foreground">{c.bins.map((n, i) => <span key={i} className={cn("flex-1 bg-agent-ink forced-colors:bg-[Highlight]", seen ? "tp-grow-y" : "opacity-0")} style={{ height: `${(n / Math.max(...c.bins)) * 100}%`, minHeight: n ? 2 : 0, "--i": i * 0.5 } as React.CSSProperties} />)}</div>
              ) : (
                <ul role="list" className="grid content-end gap-1.5 text-[13px]">{c.top.map(([t, n]) => <li key={t} className="relative flex justify-between gap-2 px-1.5"><span aria-hidden className={cn("absolute inset-y-0 start-0 bg-agent-soft", seen && "tp-grow-x")} style={{ width: `${(n / c.of) * 100}%` }} /><span className="relative truncate">{t}</span><span className="relative text-quiet tabular-nums">{n}</span></li>)}</ul>
              )}
              <p className="text-[13px] text-quiet tabular-nums">{c.kind === "number" ? <span className="flex justify-between"><span>{write(c.lo)}</span><span>{write(c.hi)}</span></span> : "\u00a0"}</p>
              <p className={cn("text-[13px] tabular-nums", c.missing ? "font-medium text-warning" : "text-quiet")}>{c.missing ? `${c.missing} missing` : c.kind === "number" ? `Average ${write(c.mean)}` : "Nothing missing"}</p>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </figure>
  )
}
