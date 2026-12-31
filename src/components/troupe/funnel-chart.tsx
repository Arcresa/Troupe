"use client"

import * as React from "react"
import { useSeen } from "@/hooks/troupe/use-seen"
import { cn } from "@/lib/utils"

export interface FunnelChartProps extends Omit<React.ComponentProps<"figure">, "children"> {
  /** Says what is drawn: "From a question to an answer". */
  label: string
  /** From the first to the last. Each is part of the one before it. */
  stages: { label: string; value: number }[]
  format?: (n: number) => string
}
const plainNumber = (n: number) => n.toLocaleString("en")

/** How many get from one step to the next, and where most are lost. */
export function FunnelChart({ label, stages, format = plainNumber, className, ...props }: FunnelChartProps) {
  const { ref, seen } = useSeen<HTMLOListElement>()
  const top = Math.max(stages[0]?.value ?? 0, 1)
  const keep = stages.map((s, i) => (i ? s.value / (stages[i - 1].value || 1) : 1))
  const worst = keep.length > 2 ? keep.indexOf(Math.min(...keep.slice(1))) : -1
  return (
    <figure data-slot="funnel-chart" className={cn("min-w-0 text-sm", className)} {...props}>
      <figcaption className="mb-4 font-medium">{label}</figcaption>
      <ol ref={ref} className="grid">
        {stages.map((s, i) => {
          const [now, next] = [(s.value / top) * 100, ((stages[i + 1]?.value ?? s.value) / top) * 100]
          return (
            <li key={s.label} className="grid grid-cols-[minmax(5rem,9rem)_minmax(0,1fr)] gap-x-4">
              <span className="self-center"><span className="block font-medium">{s.label}</span><span className="text-quiet tabular-nums">{format(s.value)}</span></span>
              <span aria-hidden className="relative block h-14"><span className={cn("absolute inset-y-0 start-0 bg-agent-ink transition-[width] duration-700 ease-[steps(14)] motion-reduce:transition-none forced-colors:bg-[Highlight]")} style={{ width: seen ? `${Math.max(0.6, now)}%` : 0, transitionDelay: `${i * 90}ms` }} /></span>
              {i < stages.length - 1 && (
                <>
                  <span className={cn("self-center py-1 text-[13px] tabular-nums", i + 1 === worst ? "font-medium text-alarm" : "text-quiet")}>{Math.round(keep[i + 1] * 100)}% go on{i + 1 === worst && <span className="sr-only">, the largest loss</span>}</span>
                  <span aria-hidden className="block h-10 text-agent-ink"><svg viewBox="0 0 100 10" preserveAspectRatio="none" className={cn("size-full transition-opacity duration-500 rtl:-scale-x-100", !seen && "opacity-0")}><path d={`M0 0H${now}L${next} 10H0Z`} fill="currentColor" opacity=".16" /></svg></span>
                </>
              )}
            </li>
          )
        })}
      </ol>
    </figure>
  )
}
