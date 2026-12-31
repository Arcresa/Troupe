"use client"

import * as React from "react"
import { useSeen } from "@/hooks/troupe/use-seen"
import { Button } from "@/components/troupe/button"
import { Table } from "@/components/troupe/table"
import { cn } from "@/lib/utils"

export interface OptionRadarProps extends React.ComponentProps<"figure"> {
  /** Says what is compared: "How the options do". */
  label: string
  /** Three to seven things that were judged. */
  measures: string[]
  /** Up to three, each with a score from 0 to 100 for every measure. */
  options: { id: string; name: string; scores: number[] }[]
  /** Draws this one on top and the others behind it. */
  value?: string
  onValueChange?: (id: string) => void
}
const DASH = ["none", "7 4", "2 4"]
/** Options on one drawing, measure by measure. The shapes differ by line as well, and the scores are written out below. */
export function OptionRadar({ label, measures, options, value, onValueChange, className, ...props }: OptionRadarProps) {
  const { ref, seen } = useSeen<SVGSVGElement>()
  const id = React.useId()
  const n = measures.length
  const at = (i: number, r: number) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [150 + Math.cos(a) * r, 128 + Math.sin(a) * r] }
  const ring = (r: number) => measures.map((_, i) => at(i, r).map((v) => v.toFixed(1)).join(",")).join(" ")
  const on = options.find((o) => o.id === value) ?? options[0]
  const back = options.filter((o) => o !== on)
  if (!on || n < 3) return null
  return (
    <figure data-slot="option-radar" className={cn("@container min-w-0 text-sm", className)} {...props}>
      <figcaption className="mb-3 font-medium">{label}</figcaption>
      <div className="grid items-center gap-x-8 gap-y-4 @xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <svg ref={ref} viewBox="0 0 300 260" aria-hidden className="mx-auto block w-full max-w-sm overflow-visible">
          <defs><pattern id={`${id}p`} width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0h3v3h-3zM3 3h3v3h-3z" fill="var(--agent-ink)" opacity=".55" shapeRendering="crispEdges" /></pattern></defs>
          {[25, 50, 75, 100].map((r) => <polygon key={r} points={ring(r * 0.94)} fill="none" stroke="var(--border)" />)}
          {measures.map((m, i) => { const [x, y] = at(i, 94); const [tx, ty] = at(i, 108); return <g key={m}><path d={`M150 128L${x} ${y}`} stroke="var(--border)" /><text x={tx} y={ty + (Math.abs(ty - 128) < 40 ? 4 : ty > 128 ? 10 : 0)} fontSize="12" fill="var(--quiet)" textAnchor={Math.abs(tx - 150) < 12 ? "middle" : tx > 150 ? "start" : "end"}>{m.length > 14 ? `${m.slice(0, 13)}…` : m}</text></g> })}
          {back.map((o) => <polygon key={o.id} points={measures.map((_, i) => at(i, (o.scores[i] ?? 0) * 0.94).join(",")).join(" ")} fill="none" stroke="var(--quiet)" strokeWidth="1.5" strokeDasharray={DASH[options.indexOf(o)] === "none" ? undefined : DASH[options.indexOf(o)]} />)}
          <g className={cn("origin-[150px_128px] transition-[scale,opacity] duration-500 ease-[steps(10)] motion-reduce:transition-none", !seen && "scale-0 opacity-0")}>
            <polygon points={measures.map((_, i) => at(i, (on.scores[i] ?? 0) * 0.94).join(",")).join(" ")} fill={`url(#${id}p)`} stroke="var(--agent-ink)" strokeWidth="2" strokeDasharray={DASH[options.indexOf(on)] === "none" ? undefined : DASH[options.indexOf(on)]} />
            {measures.map((_, i) => { const [x, y] = at(i, (on.scores[i] ?? 0) * 0.94); return <rect key={i} x={x - 3.5} y={y - 3.5} width="7" height="7" fill="var(--agent-ink)" stroke="var(--background)" /> })}
          </g>
        </svg>
        <div className="min-w-0 overflow-x-auto">
          <Table plain label={`${label}, out of 100`} className="text-[length:inherit]">
            <thead><tr><td />{options.map((o, i) => <th key={o.id} scope="col" className="p-1.5 text-end font-medium">
              {onValueChange ? <Button variant="bare" aria-pressed={o === on} onClick={() => onValueChange(o.id)} className="inline-flex flex-col items-end gap-1 rounded-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring">{o.name}<Line i={i} on={o === on} /></Button> : <span className="inline-flex flex-col items-end gap-1">{o.name}<Line i={i} on={o === on} /></span>}
            </th>)}</tr></thead>
            <tbody>{measures.map((m, i) => { const best = Math.max(...options.map((o) => o.scores[i] ?? 0)); return <tr key={m} className="border-t border-border"><th scope="row" className="py-1.5 text-start font-normal text-quiet">{m}</th>{options.map((o) => <td key={o.id} className={cn("p-1.5 text-end tabular-nums", o.scores[i] === best ? "font-semibold" : "text-quiet")}>{o.scores[i]}{o.scores[i] === best && <span className="sr-only">, the best</span>}</td>)}</tr> })}</tbody>
          </Table>
        </div>
      </div>
    </figure>
  )
}
const Line = ({ i, on }: { i: number; on: boolean }) => <svg aria-hidden width="32" height="4"><path d="M0 2H32" stroke={on ? "var(--agent-ink)" : "var(--quiet)"} strokeWidth={on ? 3 : 1.5} strokeDasharray={DASH[i] === "none" ? undefined : DASH[i]} /></svg>
