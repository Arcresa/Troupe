"use client"

import * as React from "react"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { Table } from "@/components/troupe/table"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/troupe/tooltip"
import { cn } from "@/lib/utils"

export interface HeatmapProps extends Omit<React.ComponentProps<"figure">, "children"> {
  /** Says what is drawn: "When questions come in". */
  label: string
  /** What goes across. */
  columns: string[]
  /** One value for every column. */
  rows: { label: string; values: number[] }[]
  format?: (n: number) => string
  /** Squares that grow, or fields that fill up. */
  look?: "size" | "fill"
  /** Shows only every so many names above the columns. */
  every?: number
}
const plainNumber = (n: number) => n.toLocaleString("en", { maximumFractionDigits: 2 })

/** How much, by two things at once. More is larger, so nothing hangs on colour. */
export function Heatmap({ label, columns, rows, format = plainNumber, look = "size", every = 1, className, ...props }: HeatmapProps) {
  const top = Math.max(...rows.flatMap((r) => r.values), 0) || 1
  return (
    <figure data-slot="heatmap" className={cn("min-w-0 text-sm", className)} {...props}>
      <figcaption className="mb-3 flex flex-wrap items-center justify-between gap-3"><span className="font-medium">{label}</span><span aria-hidden className="flex items-center gap-1.5 text-[13px] text-quiet">Less {[0.15, 0.4, 0.7, 1].map((v) => <span key={v} className="grid size-3.5 place-items-center"><span className={cn("bg-agent-ink", look === "fill" && "size-full")} style={look === "size" ? { width: `${v * 100}%`, height: `${v * 100}%` } : { opacity: v }} /></span>)} More</span></figcaption>
      <TooltipProvider delayDuration={0}>
        <ScrollArea label={label} orientation="horizontal">
          <Table plain label={label} className="w-full table-fixed border-separate border-spacing-0.5 text-[13px]">
            <thead><tr><td className="w-14" />{columns.map((c, i) => <th key={c} scope="col" className="pb-1 text-center font-normal text-quiet"><span aria-hidden={i % every !== 0 || undefined} className={cn(i % every !== 0 && "invisible")}>{c}</span></th>)}</tr></thead>
            <tbody>
              {rows.map((r, y) => (
                <tr key={r.label}>
                  <th scope="row" className="pe-2 text-start font-normal text-quiet">{r.label}</th>
                  {columns.map((c, x) => {
                    const v = Math.max(0, r.values[x] ?? 0)
                    const part = Math.sqrt(v / top)
                    return (
                      <td key={c} className="p-0">
                        <Tooltip>
                          <TooltipTrigger asChild><span className="relative grid aspect-square max-h-12 w-full min-w-3.5 place-items-center bg-muted hover:outline-1 hover:outline-foreground"><span className="sr-only">{format(v)}</span>{v > 0 && <span aria-hidden className="tp-land bg-agent-ink forced-colors:bg-[Highlight]" style={{ animationDelay: `${(x + y) * 12}ms`, ...(look === "size" ? { width: `${Math.max(12, part * 92)}%`, aspectRatio: 1 } : { width: "100%", height: "100%", opacity: 0.12 + part * 0.88 }) }} />}</span></TooltipTrigger>
                          <TooltipContent>{r.label}, {c}: {format(v)}</TooltipContent>
                        </Tooltip>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </Table>
        </ScrollArea>
      </TooltipProvider>
    </figure>
  )
}
