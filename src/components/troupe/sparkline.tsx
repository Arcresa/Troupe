"use client"

import * as React from "react"
import { useSeen } from "@/hooks/troupe/use-seen"
import { cn } from "@/lib/utils"

/** The shape of a number over time, small enough for a row of a table. The words say what the line can't. */
export function Sparkline({ values, label, width = 96, height = 24, className, ...props }: Omit<React.ComponentProps<"svg">, "values" | "width" | "height"> & { values: number[]; /** What it shows, with the outcome: "Cost this week, falling". */ label: string; width?: number; height?: number }) {
  const { ref, seen } = useSeen<SVGSVGElement>()
  const [lo, hi] = [Math.min(...values), Math.max(...values)]
  const x = (i: number) => 3 + (i / Math.max(1, values.length - 1)) * (width - 6)
  const y = (v: number) => 3 + (1 - (v - lo) / (hi - lo || 1)) * (height - 6)
  if (values.length < 2) return null
  return (
    <svg ref={ref} role="img" aria-label={label} viewBox={`0 0 ${width} ${height}`} width={width} height={height} data-slot="sparkline" className={cn("shrink-0 overflow-visible text-agent-ink", className)} {...props}>
      <path pathLength={1} className={seen ? "tp-trace" : "opacity-0"} d={values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("")} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <rect x={x(values.length - 1) - 2.5} y={y(values.at(-1)!) - 2.5} width="5" height="5" fill="currentColor" />
    </svg>
  )
}
