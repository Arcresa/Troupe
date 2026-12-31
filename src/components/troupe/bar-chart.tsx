"use client"

import * as React from "react"
import { useSeen } from "@/hooks/troupe/use-seen"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { Table } from "@/components/troupe/table"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/troupe/tooltip"
import { Button, focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

/** One solid and three densities of dots: told apart without colour, on paper too. */
const FILL = ["", "[mask:var(--tp-dots-2)]", "[mask:var(--tp-dots-1)]", "[mask:var(--tp-dots-3)]"]
const plainNumber = (n: number) => n.toLocaleString("en", { maximumFractionDigits: 2 })
export interface BarChartProps extends React.ComponentProps<"figure"> {
  /** Says what is drawn: "Runs per day". */
  label: string
  /** Up to four parts, named once. */
  series: string[]
  /** One column each, with a value for every part. */
  groups: { label: string; values: number[] }[]
  format?: (n: number) => string
  height?: number
}
/** Columns over time or by kind, in one part or several on top of each other. Point at a column or tab to it for the numbers. */
export function BarChart({ label, series, groups, format = plainNumber, height = 180, className, ...props }: BarChartProps) {
  const { ref, seen } = useSeen<HTMLDivElement>()
  const sum = (v: number[]) => v.reduce((a, b) => a + Math.max(0, b), 0)
  const top = Math.max(...groups.map((g) => sum(g.values)), 0) || 1
  if (!groups.length) return <figure data-slot="bar-chart" className={cn("grid place-items-center border border-dashed border-border text-sm text-quiet", className)} style={{ height }} {...props}><figcaption>{label}: no numbers yet.</figcaption></figure>
  return (
    <figure data-slot="bar-chart" className={cn("min-w-0", className)} {...props}>
      <figcaption className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm"><span className="font-medium">{label}</span>{series.length > 1 && <span className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-quiet">{series.map((s, i) => <span key={s} className="flex items-center gap-1.5"><span aria-hidden className={cn("size-3 bg-agent-ink", FILL[i])} />{s}</span>)}</span>}</figcaption>
      <TooltipProvider delayDuration={0}>
        <div ref={ref} className="flex items-end gap-1.5 border-b border-input sm:gap-2.5" style={{ height }}>
          {groups.map((g, n) => (
            <Tooltip key={g.label}>
              <TooltipTrigger asChild>
                <Button variant="bare" aria-label={`${g.label}: ${series.length > 1 ? series.map((s, i) => `${s} ${format(g.values[i] ?? 0)}`).join(", ") : format(g.values[0] ?? 0)}`} className={cn("group/bar flex h-full min-w-0 flex-1 cursor-default items-end rounded-sm", focusRing)}>
                  <span className={cn("flex w-full flex-col-reverse gap-0.5 transition-opacity group-hover/bar:opacity-75", seen ? "tp-grow-y" : "opacity-0")} style={{ height: `${(sum(g.values) / top) * 100}%`, "--i": n } as React.CSSProperties}>
                    {g.values.map((v, i) => v > 0 && <span key={i} className={cn("min-h-0.5 bg-agent-ink forced-colors:bg-[Highlight]", FILL[i])} style={{ flex: `${v} 0 0` }} />)}
                  </span>
                </Button>
              </TooltipTrigger>
              <TooltipContent><span className="block font-medium">{g.label}</span>{series.map((s, i) => <span key={s} className="flex justify-between gap-4 tabular-nums"><span className="opacity-75">{s}</span>{format(g.values[i] ?? 0)}</span>)}</TooltipContent>
            </Tooltip>
          ))}
        </div>
      </TooltipProvider>
      <div aria-hidden className="flex gap-1.5 pt-1.5 text-center text-[12px] text-quiet sm:gap-2.5">{groups.map((g, i) => <span key={g.label} className={cn("min-w-0 flex-1 truncate", groups.length > 8 && i % 2 && "max-sm:invisible")}>{g.label}</span>)}</div>
      <Disclosure><DisclosureTrigger className="mt-1 min-h-8 w-fit text-[13px] text-quiet">Show the numbers</DisclosureTrigger><DisclosureContent><Table plain label={label} className="mt-1 w-full max-w-md"><thead><tr><td />{series.map((s) => <th key={s} scope="col" className="py-1 text-end font-normal text-quiet">{s}</th>)}</tr></thead><tbody>{groups.map((g) => <tr key={g.label} className="border-t border-border"><th scope="row" className="py-1 text-start font-normal text-quiet">{g.label}</th>{series.map((s, i) => <td key={s} className="py-1 text-end tabular-nums">{format(g.values[i] ?? 0)}</td>)}</tr>)}</tbody></Table></DisclosureContent></Disclosure>
    </figure>
  )
}
