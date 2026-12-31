"use client"

import * as React from "react"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { Table } from "@/components/troupe/table"
import { cn } from "@/lib/utils"

const plainNumber = (n: number) => n.toLocaleString("en", { maximumFractionDigits: 2 })

const nice = (n: number) => {
  if (n <= 0) return 1
  const p = 10 ** Math.floor(Math.log10(n))
  return ([1, 1.5, 2, 3, 4, 5, 6, 8, 10].find((m) => m * p >= n) ?? 10) * p
}

export interface LineChartProps extends React.ComponentProps<"figure"> {
  /** Says what is drawn: "Cost per day". */
  label: string
  points: { label: string; value: number }[]
  format?: (n: number) => string
  /** A limit or target, drawn as a dashed line. */
  limit?: { value: number; label: string }
  height?: number
}

/** One thing over time. Point at it or use the arrow keys to read a day. The same numbers are in a table below. */
export function LineChart({ label, points, format = plainNumber, limit, height = 180, className, ...props }: LineChartProps) {
  const box = React.useRef<HTMLDivElement>(null)
  const [width, setWidth] = React.useState(560)
  const [at, setAt] = React.useState<number | null>(null)
  const any = points.length > 0
  React.useEffect(() => {
    if (!box.current) return
    const watch = new ResizeObserver(([e]) => setWidth(Math.max(200, e.contentRect.width)))
    watch.observe(box.current)
    return () => watch.disconnect()
  }, [any])
  const top = nice(Math.max(...points.map((p) => p.value), limit?.value ?? 0, 0))
  const pad = { l: Math.max(format(top).length, format(top / 2).length) * 7 + 10, r: 12, t: 12, b: 24 }
  const n = points.length
  const x = (i: number) => pad.l + (n < 2 ? 0.5 : i / (n - 1)) * (width - pad.l - pad.r)
  const y = (v: number) => pad.t + (1 - Math.max(0, v) / top) * (height - pad.t - pad.b)
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join("")
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor((width - pad.l) / 72))))
  const near = (e: React.PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect(); const px = ((e.clientX - box.left) * e.currentTarget.offsetWidth) / box.width
    setAt(Math.max(0, Math.min(n - 1, Math.round(((px - pad.l) / (width - pad.l - pad.r)) * (n - 1)))))
  }
  const now = at === null ? null : points[at]
  if (!n) return <figure data-slot="line-chart" className={cn("grid place-items-center border border-dashed border-border text-sm text-quiet", className)} style={{ height }} {...props}><figcaption>{label}: no numbers yet.</figcaption></figure>
  return (
    <figure data-slot="line-chart" className={cn("min-w-0", className)} {...props}>
      <figcaption className="mb-2 text-sm font-medium">{label}</figcaption>
      <div
        ref={box} dir="ltr" tabIndex={0} role="slider" aria-label={`${label}, point by point`} aria-valuemin={1} aria-valuemax={n} aria-valuenow={(at ?? n - 1) + 1} aria-valuetext={`${points[at ?? n - 1].label}: ${format(points[at ?? n - 1].value)}`}
        onPointerMove={near} onPointerDown={near} onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)}
        onKeyDown={(e) => {
          const from = at ?? n - 1
          const to = { ArrowLeft: from - 1, ArrowDown: from - 1, ArrowRight: from + 1, ArrowUp: from + 1, Home: 0, End: n - 1 }[e.key]
          if (to !== undefined) (e.preventDefault(), setAt(Math.max(0, Math.min(n - 1, to))))
        }}
        className="relative touch-pan-y rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden className="block max-w-full text-[12px]">
          {[0, 0.5, 1].map((f) => <g key={f}><path d={`M${pad.l} ${y(top * f)}H${width - pad.r}`} stroke="var(--border)" /><text x={pad.l - 8} y={y(top * f) + 4} textAnchor="end" fill="var(--quiet)">{format(top * f)}</text></g>)}
          {points.map((p, i) => i % every === 0 && <text key={i} x={x(i)} y={height - 6} textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"} fill="var(--quiet)">{p.label}</text>)}
          {limit && <><path d={`M${pad.l} ${y(limit.value)}H${width - pad.r}`} stroke="var(--quiet)" strokeWidth="1.5" strokeDasharray="6 4" /><text x={width - pad.r} y={y(limit.value) - 6} textAnchor="end" fill="var(--quiet)">{limit.label} {format(limit.value)}</text></>}
          <path pathLength={1} className="tp-trace" d={line} fill="none" stroke="var(--agent-ink)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {at === null ? <rect x={x(n - 1) - 4} y={y(points[n - 1].value) - 4} width="8" height="8" fill="var(--agent-ink)" stroke="var(--background)" strokeWidth="2" /> : <><path d={`M${x(at)} ${pad.t}V${height - pad.b}`} stroke="var(--input)" /><rect x={x(at) - 5} y={y(points[at].value) - 5} width="10" height="10" fill="var(--agent-ink)" stroke="var(--background)" strokeWidth="2" /></>}
        </svg>
        {now && at !== null && <div className="pointer-events-none absolute top-0 rounded-md bg-popover px-2.5 py-1.5 text-sm whitespace-nowrap text-popover-foreground shadow-float" style={x(at) > width / 2 ? { right: width - x(at) + 10 } : { left: x(at) + 10 }}><span className="block font-semibold tabular-nums">{format(now.value)}</span><span className="text-[13px] text-quiet">{now.label}</span></div>}
      </div>
      <Disclosure><DisclosureTrigger className="mt-1 min-h-8 w-fit text-[13px] text-quiet">Show the numbers</DisclosureTrigger><DisclosureContent><Table plain label={label} className="mt-1 w-full max-w-sm"><tbody>{points.map((p, i) => <tr key={i} className="border-t border-border"><th scope="row" className="py-1 text-start font-normal text-quiet">{p.label}</th><td className="py-1 text-end tabular-nums">{format(p.value)}</td></tr>)}</tbody></Table></DisclosureContent></Disclosure>
    </figure>
  )
}
