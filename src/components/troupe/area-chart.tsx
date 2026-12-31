"use client"

import * as React from "react"
import { useSeen } from "@/hooks/troupe/use-seen"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { Table } from "@/components/troupe/table"
import { cn } from "@/lib/utils"

const plainNumber = (n: number) => n.toLocaleString("en", { maximumFractionDigits: 2 })
const nice = (n: number) => { if (n <= 0) return 1; const p = 10 ** Math.floor(Math.log10(n)); return ([1, 1.5, 2, 3, 4, 5, 6, 8, 10].find((m) => m * p >= n) ?? 10) * p }

export interface AreaChartProps extends Omit<React.ComponentProps<"figure">, "children"> {
  /** Says what is drawn: "Words read, by agent". */
  label: string
  /** Up to four parts, from the bottom up. */
  series: string[]
  /** One for every moment, with a value for every part. */
  points: { label: string; values: number[] }[]
  format?: (n: number) => string
  /** On top of each other, or each as its share of the whole. */
  mode?: "stacked" | "share"
  /** Corners between two moments, or steps for things that change at once. */
  line?: "straight" | "step"
  /** Height in pixels. */
  height?: number
}
const DOTS = ["M0 0h6v6h-6z", "M0 0h3v3h-3zM3 3h3v3h-3zM3 0h1v1h-1z", "M0 0h2v2h-2zM3 3h2v2h-2z", "M1 1h2v2h-2z"]

/** Several things over time, stacked. Point at it or use the arrow keys to read one moment. */
export function AreaChart({ label, series, points, format = plainNumber, mode = "stacked", line = "straight", height = 220, className, ...props }: AreaChartProps) {
  const id = React.useId()
  const { ref, seen } = useSeen<HTMLDivElement>()
  const [width, setWidth] = React.useState(560)
  const [at, setAt] = React.useState<number | null>(null)
  const n = points.length
  React.useEffect(() => {
    if (!ref.current) return
    const watch = new ResizeObserver(([e]) => setWidth(Math.max(200, e.contentRect.width)))
    watch.observe(ref.current)
    return () => watch.disconnect()
  }, [ref, n > 0])
  if (!n) return <figure data-slot="area-chart" className={cn("grid place-items-center border border-dashed border-border text-sm text-quiet", className)} style={{ height }} {...props}><figcaption>{label}: no numbers yet.</figcaption></figure>
  const parts = series.slice(0, 4)
  const val = (i: number, s: number) => Math.max(0, points[i].values[s] ?? 0)
  const sum = (i: number) => parts.reduce((a, _, s) => a + val(i, s), 0)
  const top = mode === "share" ? 1 : nice(Math.max(...points.map((_, i) => sum(i))))
  const say = (v: number) => (mode === "share" ? `${Math.round(v * 100)}%` : format(v))
  const upTo = (i: number, s: number) => { let a = 0; for (let k = 0; k < s; k++) a += val(i, k); return mode === "share" ? a / (sum(i) || 1) : a }
  const pad = { l: Math.max(say(top).length, say(top / 2).length) * 7 + 10, r: 12, t: 12, b: 24 }
  const x = (i: number) => pad.l + (n < 2 ? 0.5 : i / (n - 1)) * (width - pad.l - pad.r)
  const y = (v: number) => pad.t + (1 - v / top) * (height - pad.t - pad.b)
  const edge = (s: number) => points.flatMap((_, i) => (line === "step" && i ? [[(x(i - 1) + x(i)) / 2, y(upTo(i - 1, s))], [(x(i - 1) + x(i)) / 2, y(upTo(i, s))], [x(i), y(upTo(i, s))]] : [[x(i), y(upTo(i, s))]]))
  const path = (p: number[][]) => p.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join("L")
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor((width - pad.l) / 72))))
  const near = (e: React.PointerEvent<HTMLElement>) => { const box = e.currentTarget.getBoundingClientRect(); const px = ((e.clientX - box.left) * e.currentTarget.offsetWidth) / box.width; setAt(Math.max(0, Math.min(n - 1, Math.round(((px - pad.l) / (width - pad.l - pad.r)) * (n - 1))))) }
  const spoken = (i: number) => `${points[i].label}: ${parts.map((s, k) => `${s} ${format(val(i, k))}`).join(", ")}`
  const swatch = (s: number) => <svg aria-hidden viewBox="0 0 12 12" className="size-3 shrink-0"><rect x=".5" y=".5" width="11" height="11" fill={`url(#${id}${s})`} stroke="var(--agent-ink)" /></svg>
  return (
    <figure data-slot="area-chart" className={cn("min-w-0", className)} {...props}>
      <figcaption className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm"><span className="font-medium">{label}</span><span className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">{parts.map((s, i) => <span key={s} className="inline-flex items-center gap-1.5">{swatch(i)}{s}</span>)}</span></figcaption>
      <div
        ref={ref} dir="ltr" tabIndex={0} role="slider" aria-label={`${label}, moment by moment`} aria-valuemin={1} aria-valuemax={n} aria-valuenow={(at ?? n - 1) + 1} aria-valuetext={spoken(at ?? n - 1)}
        onPointerMove={near} onPointerDown={near} onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)}
        onKeyDown={(e) => {
          const from = at ?? n - 1
          const to = { ArrowLeft: from - 1, ArrowDown: from - 1, ArrowRight: from + 1, ArrowUp: from + 1, Home: 0, End: n - 1 }[e.key]
          if (to !== undefined) (e.preventDefault(), setAt(Math.max(0, Math.min(n - 1, to))))
        }}
        className="relative touch-pan-y rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden className="block max-w-full text-[12px]">
          <defs>{DOTS.map((d, i) => <pattern key={i} id={`${id}${i}`} width="6" height="6" patternUnits="userSpaceOnUse"><path d={d} fill="var(--agent-ink)" shapeRendering="crispEdges" /></pattern>)}<clipPath id={`${id}c`}><rect x="0" y="0" height={height} width={seen ? width : 0} className="transition-[width] duration-1000 ease-[steps(24)] motion-reduce:transition-none" /></clipPath></defs>
          {[0, 0.5, 1].map((f) => <g key={f}><path d={`M${pad.l} ${y(top * f)}H${width - pad.r}`} stroke="var(--border)" /><text x={pad.l - 8} y={y(top * f) + 4} textAnchor="end" fill="var(--quiet)">{say(top * f)}</text></g>)}
          <g clipPath={`url(#${id}c)`}>
            {parts.map((s, i) => <path key={s} d={`M${path(edge(i + 1))}L${path(edge(i).reverse())}Z`} fill={`url(#${id}${i})`} />)}
            {parts.map((s, i) => <React.Fragment key={s}><path d={`M${path(edge(i + 1))}`} fill="none" stroke="var(--background)" strokeWidth="5" /><path d={`M${path(edge(i + 1))}`} fill="none" stroke="var(--agent-ink)" strokeWidth="1.5" /></React.Fragment>)}
          </g>
          {points.map((p, i) => i % every === 0 && <text key={i} x={x(i)} y={height - 6} textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"} fill="var(--quiet)">{p.label}</text>)}
          {at !== null && <><path d={`M${x(at)} ${pad.t}V${height - pad.b}`} stroke="var(--foreground)" />{parts.map((s, i) => <rect key={s} x={x(at) - 4} y={y(upTo(at, i + 1)) - 4} width="8" height="8" fill="var(--agent-ink)" stroke="var(--background)" strokeWidth="2" />)}</>}
        </svg>
        {at !== null && <div className="pointer-events-none absolute top-0 min-w-36 rounded-md bg-popover px-2.5 py-1.5 text-sm text-popover-foreground shadow-float" style={x(at) > width / 2 ? { right: width - x(at) + 10 } : { left: x(at) + 10 }}><p className="font-medium">{points[at].label}</p>{parts.map((s, i) => <p key={s} className="flex justify-between gap-5 whitespace-nowrap tabular-nums"><span className="text-muted-foreground">{s}</span>{format(val(at, i))}</p>)}</div>}
      </div>
      <Disclosure><DisclosureTrigger className="mt-1 min-h-8 w-fit text-[13px] text-quiet">Show the numbers</DisclosureTrigger><DisclosureContent><div className="overflow-x-auto"><Table plain label={label} className="mt-1 w-full max-w-lg"><thead><tr><td />{parts.map((s) => <th key={s} scope="col" className="px-2 py-1 text-end font-medium">{s}</th>)}</tr></thead><tbody>{points.map((p, i) => <tr key={p.label} className="border-t border-border"><th scope="row" className="py-1 text-start font-normal">{p.label}</th>{parts.map((s, k) => <td key={s} className="px-2 py-1 text-end tabular-nums">{format(val(i, k))}</td>)}</tr>)}</tbody></Table></div></DisclosureContent></Disclosure>
    </figure>
  )
}
