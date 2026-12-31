"use client"

import * as React from "react"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { Table } from "@/components/troupe/table"
import { cn } from "@/lib/utils"

export interface ScatterPoint { id: string; label: string; x: number; y: number; /** Which kind it is. Each kind has its own sign. */ kind?: string }
export interface ScatterChartProps extends Omit<React.ComponentProps<"figure">, "children" | "onSelect"> {
  /** Says what is drawn: "Cost and daylight of every option". */
  label: string
  /** In any order. */
  points: ScatterPoint[]
  /** What goes across. */
  across: string
  /** What goes up. */
  up: string
  /** Writes the numbers across. */
  formatX?: (n: number) => string
  /** Writes the numbers going up. */
  formatY?: (n: number) => string
  /** Height in pixels. */
  height?: number
  /** Called when a point is pressed. */
  onSelect?: (id: string) => void
}
const plainNumber = (n: number) => n.toLocaleString("en", { maximumFractionDigits: 1 })
/** Square, ring, cross and diamond: told apart without colour. */
const SIGN = [
  <rect key="0" x="-5" y="-5" width="10" height="10" fill="currentColor" />,
  <rect key="1" x="-4.25" y="-4.25" width="8.5" height="8.5" fill="var(--background)" stroke="currentColor" strokeWidth="1.75" />,
  <path key="2" d="M-5-5 5 5M5-5-5 5" stroke="currentColor" strokeWidth="2.25" />,
  <rect key="3" x="-4.5" y="-4.5" width="9" height="9" transform="rotate(45)" fill="currentColor" />,
]
function scale(values: number[]) {
  const [lo, hi] = [Math.min(...values), Math.max(...values)]
  const raw = (hi - lo || Math.abs(hi) || 1) / 4
  const p = 10 ** Math.floor(Math.log10(raw))
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * p >= raw) ?? 10) * p
  const from = Math.floor((lo - raw * 0.15) / step) * step
  const ticks: number[] = []
  for (let v = from; ; v += step) { ticks.push(+v.toFixed(6)); if (v >= hi || ticks.length > 9) break }
  return ticks
}

/** Many things by two measures. Point at one, or go through them with the arrow keys, from left to right. */
export function ScatterChart({ label, points, across, up, formatX = plainNumber, formatY = plainNumber, height = 300, onSelect, className, ...props }: ScatterChartProps) {
  const box = React.useRef<HTMLDivElement>(null)
  const [width, setWidth] = React.useState(560)
  const [on, setOn] = React.useState<string | null>(null)
  const any = points.length > 0
  React.useEffect(() => {
    if (!box.current) return
    const watch = new ResizeObserver(([e]) => setWidth(Math.max(220, e.contentRect.width)))
    watch.observe(box.current)
    return () => watch.disconnect()
  }, [any])
  if (!any) return <figure data-slot="scatter-chart" className={cn("grid place-items-center border border-dashed border-border text-sm text-quiet", className)} style={{ height }} {...props}><figcaption>{label}: no numbers yet.</figcaption></figure>
  const kinds = [...new Set(points.map((p) => p.kind ?? ""))].slice(0, 4)
  const [xs, ys] = [scale(points.map((p) => p.x)), scale(points.map((p) => p.y))]
  const pad = { l: Math.max(...ys.map((v) => formatY(v).length)) * 7 + 12, r: 14, t: 10, b: 26 }
  const x = (v: number) => pad.l + ((v - xs[0]) / (xs.at(-1)! - xs[0])) * (width - pad.l - pad.r)
  const y = (v: number) => pad.t + (1 - (v - ys[0]) / (ys.at(-1)! - ys[0])) * (height - pad.t - pad.b)
  const order = [...points].sort((a, b) => a.x - b.x)
  const at = order.findIndex((p) => p.id === on)
  const now = at < 0 ? null : order[at]
  const near = (e: React.PointerEvent<HTMLElement>) => {
    const b = e.currentTarget.getBoundingClientRect()
    const k = e.currentTarget.offsetWidth / b.width
    const [px, py] = [(e.clientX - b.left) * k, (e.clientY - b.top) * k]
    const far = (p: ScatterPoint) => Math.hypot(x(p.x) - px, y(p.y) - py)
    const best = points.reduce((m, p) => (far(p) < far(m) ? p : m))
    setOn(far(best) < 34 ? best.id : null)
  }
  const say = (p: ScatterPoint) => `${p.label}${p.kind ? `, ${p.kind}` : ""}: ${across} ${formatX(p.x)}, ${up} ${formatY(p.y)}`
  return (
    <figure data-slot="scatter-chart" className={cn("min-w-0 text-sm", className)} {...props}>
      <figcaption className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"><span className="font-medium">{label}</span>{kinds.length > 1 && <span className="flex flex-wrap gap-x-4 text-muted-foreground">{kinds.map((k, i) => <span key={k} className="inline-flex items-center gap-1.5"><svg aria-hidden viewBox="-7 -7 14 14" className="size-3.5 text-agent-ink">{SIGN[i]}</svg>{k}</span>)}</span>}</figcaption>
      <p aria-hidden className="pb-1 text-[13px] text-quiet">{up}</p>
      <div
        ref={box} dir="ltr" tabIndex={0} role="slider" aria-label={`${label}, point by point`} aria-valuemin={1} aria-valuemax={order.length} aria-valuenow={Math.max(1, at + 1)} aria-valuetext={say(now ?? order[0])}
        onPointerMove={near} onPointerLeave={() => setOn(null)} onBlur={() => setOn(null)} onClick={() => on && onSelect?.(on)}
        onKeyDown={(e) => {
          const to = { ArrowLeft: at - 1, ArrowDown: at - 1, ArrowRight: at + 1, ArrowUp: at + 1, Home: 0, End: order.length - 1 }[e.key]
          if (to !== undefined) (e.preventDefault(), setOn(order[Math.max(0, Math.min(order.length - 1, to))].id))
          if (e.key === "Enter" && on) onSelect?.(on)
        }}
        className={cn("relative rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", onSelect && on && "cursor-pointer")}
      >
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden className="block max-w-full text-[12px]">
          {ys.map((v) => <g key={v}><path d={`M${pad.l} ${y(v)}H${width - pad.r}`} stroke="var(--border)" /><text x={pad.l - 8} y={y(v) + 4} textAnchor="end" fill="var(--quiet)">{formatY(v)}</text></g>)}
          {xs.map((v, i) => (width > 380 || i % 2 === 0) && <g key={v}><path d={`M${x(v)} ${pad.t}V${height - pad.b}`} stroke="var(--border)" /><text x={x(v)} y={height - 8} textAnchor={i === xs.length - 1 ? "end" : "middle"} fill="var(--quiet)">{formatX(v)}</text></g>)}
          {now && <path d={`M${pad.l} ${y(now.y)}H${x(now.x)}V${height - pad.b}`} fill="none" stroke="var(--foreground)" strokeDasharray="4 4" />}
          <g className="text-agent-ink forced-colors:text-[CanvasText]">{order.map((p, i) => <g key={p.id} transform={`translate(${x(p.x).toFixed(1)} ${y(p.y).toFixed(1)})${p.id === on ? " scale(1.5)" : ""}`} opacity={on && p.id !== on ? 0.45 : 1}><g className="tp-word" style={{ animationDelay: `${i * 18}ms` }}>{SIGN[Math.max(0, kinds.indexOf(p.kind ?? ""))]}</g></g>)}</g>
        </svg>
        {now && <div className="pointer-events-none absolute rounded-md bg-popover px-2.5 py-1.5 whitespace-nowrap text-popover-foreground shadow-float" style={{ top: Math.max(0, y(now.y) - 62), ...(x(now.x) > width / 2 ? { right: width - x(now.x) + 12 } : { left: x(now.x) + 12 }) }}><p className="font-medium">{now.label}</p><p className="text-[13px] text-quiet tabular-nums">{formatX(now.x)}, {formatY(now.y)}</p></div>}
      </div>
      <p aria-hidden className="text-end text-[13px] text-quiet">{across}</p>
      <Disclosure><DisclosureTrigger className="min-h-8 w-fit text-[13px] text-quiet">Show the numbers</DisclosureTrigger><DisclosureContent><Table plain label={label} className="mt-1 w-full max-w-md"><thead><tr><td /><th scope="col" className="py-1 text-end font-medium">{across}</th><th scope="col" className="py-1 text-end font-medium">{up}</th></tr></thead><tbody>{order.map((p) => <tr key={p.id} className="border-t border-border"><th scope="row" className="py-1 text-start font-normal">{p.label}</th><td className="py-1 text-end tabular-nums">{formatX(p.x)}</td><td className="py-1 text-end tabular-nums">{formatY(p.y)}</td></tr>)}</tbody></Table></DisclosureContent></Disclosure>
    </figure>
  )
}
