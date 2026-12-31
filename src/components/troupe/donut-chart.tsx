"use client"

import * as React from "react"
import { useSeen } from "@/hooks/troupe/use-seen"
import { cn } from "@/lib/utils"

export interface DonutChartProps extends Omit<React.ComponentProps<"figure">, "children"> {
  /** Says what is drawn: "Where the hours went". */
  label: string
  /** Up to six parts, biggest first reads best. */
  parts: { label: string; value: number }[]
  format?: (n: number) => string
  /** Words under the number in the middle. */
  total?: string
  /** Width of the ring in pixels. */
  size?: number
  /** How thick the ring is, from 0.1 to 1. 1 makes a pie. */
  thickness?: number
}
const plainNumber = (n: number) => n.toLocaleString("en", { maximumFractionDigits: 2 })
/** Told apart by pattern, so it works without colour and on paper. The last one is only an outline. */
const FILL = ["solid", "dense", "lines", "half", "light", "none"] as const

/** Parts of a whole. Each part has its own pattern, and the numbers stand beside it. */
export function DonutChart({ label, parts, format = plainNumber, total, size = 200, thickness = 0.36, className, ...props }: DonutChartProps) {
  const { ref, seen } = useSeen<SVGSVGElement>()
  const [on, setOn] = React.useState<number | null>(null)
  const id = React.useId()
  const shown = parts.slice(0, 6).map((p) => ({ ...p, value: Math.max(0, p.value) }))
  const sum = shown.reduce((a, p) => a + p.value, 0)
  const inner = 96 * (1 - Math.max(0.1, Math.min(1, thickness)))
  const point = (turn: number, r: number) => { const a = turn * Math.PI * 2 - Math.PI / 2; return `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}` }
  const slice = (a: number, b: number) => {
    // A full ring can't be one arc.
    const end = Math.min(b, a + 0.9999)
    const big = end - a > 0.5 ? 1 : 0
    return `M${point(a, 96)}A96 96 0 ${big} 1 ${point(end, 96)}L${point(end, inner)}A${inner} ${inner} 0 ${big} 0 ${point(a, inner)}Z`
  }
  let from = 0
  const paint = (i: number) => (FILL[i] === "solid" ? "var(--agent-ink)" : FILL[i] === "none" ? "var(--background)" : `url(#${id}${FILL[i]})`)
  const patterns = (
    <defs>
      {([["dense", "M0 0h3v3h-3zM3 3h3v3h-3zM3 0h1v1h-1z"], ["half", "M0 0h2v2h-2zM3 3h2v2h-2z"], ["light", "M1 1h2v2h-2z"]] as const).map(([name, d]) => <pattern key={name} id={`${id}${name}`} width="6" height="6" patternUnits="userSpaceOnUse"><path d={d} fill="var(--agent-ink)" shapeRendering="crispEdges" /></pattern>)}
      <pattern id={`${id}lines`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0h2v5h-2z" fill="var(--agent-ink)" /></pattern>
    </defs>
  )
  const middle = on === null ? null : shown[on]
  return (
    <figure data-slot="donut-chart" className={cn("@container min-w-0 text-sm", className)} {...props}>
      <figcaption className="mb-3 font-medium">{label}</figcaption>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg ref={ref} viewBox="-100 -100 200 200" aria-hidden className={cn("size-full transition-[rotate,opacity] duration-700 ease-[steps(12)] motion-reduce:transition-none", !seen && "-rotate-90 opacity-0")}>
            {patterns}
            {!sum && <circle r={(96 + inner) / 2} fill="none" stroke="var(--input)" strokeDasharray="4 4" />}
            {sum > 0 && shown.map((p, i) => { const a = from; from += p.value / sum; return p.value > 0 && <path key={p.label} d={slice(a, from)} fill={paint(i)} stroke="var(--agent-ink)" strokeWidth="1.5" onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(null)} className={cn("transition-opacity duration-150", on !== null && on !== i && "opacity-35")} /> })}
          </svg>
          {thickness < 0.7 && <div aria-hidden className="pointer-events-none absolute inset-0 grid place-content-center text-center"><span className="font-heading text-2xl leading-tight font-semibold tabular-nums">{format(middle?.value ?? sum)}</span><span className="max-w-24 truncate text-[13px] text-quiet">{middle?.label ?? total}</span></div>}
        </div>
        <dl className="grid min-w-52 flex-1 gap-px">
          {shown.map((p, i) => (
            <div key={p.label} onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(null)} className={cn("grid grid-cols-[1.25rem_minmax(0,1fr)_auto_3.25rem] items-center gap-2 border-t border-border py-1.5", on === i && "bg-muted")}>
              <svg aria-hidden viewBox="0 0 14 14" className="size-3.5"><rect x=".75" y=".75" width="12.5" height="12.5" fill={paint(i)} stroke="var(--agent-ink)" strokeWidth="1.5" /></svg>
              <dt className="truncate">{p.label}</dt>
              <dd className="tabular-nums">{format(p.value)}</dd>
              <dd className="text-end text-quiet tabular-nums">{sum ? Math.round((p.value / sum) * 100) : 0}%</dd>
            </div>
          ))}
        </dl>
      </div>
    </figure>
  )
}
