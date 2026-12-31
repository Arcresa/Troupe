"use client"

import * as React from "react"
import { type Massing, MassingModel } from "@/components/troupe/massing-model"
import { Slider } from "@/components/troupe/slider"
import { cn } from "@/lib/utils"

export interface SectionCutProps extends Omit<React.ComponentProps<"figure">, "onChange"> {
  /** What is being cut: "Courtyard". */
  name: string
  /** Your building: how tall it is at each point, from -1 to 1. */
  massing: Exclude<Massing, string>
  /** How many metres one unit of height stands for. */
  metresPerUnit?: number
  /** Storey height in metres. */
  storey?: number
  /** How wide the plot is, in metres. */
  plot?: number
  /** The most the building may rise, in metres. */
  limit?: { height: number; label?: string }
  defaultCut?: number
}
const N = 96
/** A model and a drawing that belong together: move the cut through the building and its section follows. */
export function SectionCut({ name, massing, metresPerUnit = 20, storey = 3.6, plot = 60, limit, defaultCut = 0, className, ...props }: SectionCutProps) {
  const [cut, setCut] = React.useState(Math.round(((defaultCut + 1) / 2) * plot))
  const y = (cut / plot) * 2 - 1
  const heights = React.useMemo(() => Array.from({ length: N }, (_, i) => Math.max(0, massing(((i + 0.5) / N) * 2 - 1, y - 0.01)) * metresPerUnit), [massing, y, metresPerUnit])
  const top = Math.max(...heights)
  const full = Math.max(limit?.height ?? 0, 18) * 1.2
  // One metre is the same length in both directions.
  const [W, H, M] = [640, 230, Math.min(560 / plot, 190 / full)]
  const [left, ground] = [(W - plot * M) / 2, H - 28]
  const px = (i: number) => left + (i / N) * plot * M
  const py = (m: number) => ground - m * M
  const runs: { from: number; to: number; h: number }[] = []
  heights.forEach((h, i) => { const r = runs.at(-1); if (r && Math.abs(r.h - h) < 0.05) r.to = i + 1; else runs.push({ from: i, to: i + 1, h }) })
  const over = limit && top > limit.height + 0.05
  return (
    <figure data-slot="section-cut" className={cn("@container min-w-0 text-sm", className)} {...props}>
      <div className="grid gap-5 @2xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <MassingModel massing={massing} cut={y} label={`Model of ${name}, cut ${cut} metres from the back`} cells={132} className="w-full max-w-md self-center" />
        <div className="grid min-w-0 content-end">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Section through ${name}, ${cut} metres from the back. ${top > 0 ? `${top.toFixed(1)} metres at its highest${limit ? (over ? `, over the limit of ${limit.height} metres` : `, under the limit of ${limit.height} metres`) : ""}` : "No building here"}.`} className="block w-full border border-border bg-white text-[#0e0e0d]">
            {runs.filter((r) => r.h > 0.3).map((r) => {
              const [a, b, t] = [px(r.from), px(r.to), py(r.h)]
              const floors = Math.max(1, Math.round(r.h / storey))
              return (
                <g key={r.from}>
                  <rect x={a} y={t} width={b - a} height={ground - t} fill="none" stroke="currentColor" strokeWidth="5" />
                  {Array.from({ length: floors - 1 }, (_, f) => <path key={f} d={`M${a} ${py((r.h / floors) * (f + 1))}H${b}`} stroke="currentColor" strokeWidth="3" />)}
                </g>
              )
            })}
            <path d={`M0 ${ground}H${W}`} stroke="currentColor" strokeWidth="5" />
            <path d={`M0 ${ground + 5}H${W}`} stroke="currentColor" strokeWidth="6" strokeDasharray="3 3" />
            {limit && <><path d={`M${left - 24} ${py(limit.height)}H${left + plot * M + 24}`} stroke="#c8391a" strokeWidth="1.5" strokeDasharray="12 4 3 4" /><text x={left - 22} y={py(limit.height) - 6} fontSize="13" fill="#b5300f">{limit.label ?? "Limit"} {limit.height} m</text></>}
            {top > 0.3 && (() => { const i = heights.indexOf(top); const x = px(Math.min(N - 4, i + 5)); return <g><path d={`M${x} ${py(top)}V${ground}M${x - 4} ${py(top) + 6}L${x} ${py(top)}L${x + 4} ${py(top) + 6}M${x - 4} ${ground - 6}L${x} ${ground}L${x + 4} ${ground - 6}`} fill="none" stroke="#c8391a" strokeWidth="1.5" /><rect x={x + 5} y={(py(top) + ground) / 2 - 11} width="50" height="20" fill="#fff" /><text x={x + 9} y={(py(top) + ground) / 2 + 4} fontSize="13" fontWeight="600" fill="#b5300f">{top.toFixed(1)} m</text></g> })()}
          </svg>
        </div>
      </div>
      <figcaption className="mt-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4"><span aria-hidden className="font-medium">Cut</span><Slider label={`Cut through ${name}`} formatValue={(v) => `${v} m`} min={0} max={plot} value={[cut]} onValueChange={([v]) => setCut(v)} /><span className="w-32 text-end whitespace-nowrap text-quiet tabular-nums">{cut} m from back</span></figcaption>
    </figure>
  )
}
