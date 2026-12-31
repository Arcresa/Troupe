"use client"

import * as React from "react"
import { Roll } from "@/components/troupe/roll"
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react"
import { cn } from "@/lib/utils"

export interface MetricProps extends React.ComponentProps<"div"> {
  label: string
  value: string
  /** Compared with before: "12% less than last week". Say it in words. */
  change?: { text: string; direction: "up" | "down" | "same"; good?: boolean }
}

/** One number that matters, and whether it is moving the right way. */
export function Metric({ label, value, change, className, ...props }: MetricProps) {
  const Icon = change && { up: ArrowUpRight, down: ArrowDownRight, same: Minus }[change.direction]
  return (
    <div data-slot="metric" className={cn("grid min-w-0 content-start gap-0.5", className)} {...props}>
      <p className="text-sm text-quiet">{label}</p>
      <p className="text-3xl font-semibold tracking-tight wrap-anywhere"><Roll>{value}</Roll></p>
      {change && Icon && <p className={cn("flex items-start gap-1 text-[13px]", change.good === undefined ? "text-quiet" : change.good ? "text-success" : "text-alarm")}><Icon aria-hidden className="mt-0.5 size-3.5 shrink-0" />{change.text}</p>}
    </div>
  )
}
