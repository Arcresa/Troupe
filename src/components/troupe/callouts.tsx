"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface Callout {
  id: string
  /** Where it points, in percent from the left and the top of the picture. */
  at: [x: number, y: number]
  title: string
  text?: React.ReactNode
  /** Which margin the words stand in. */
  side?: "start" | "end"
}
export interface CalloutsProps extends React.ComponentProps<"figure"> {
  /** Names the whole: "The parts of a tool call". */
  label: string
  /** What is pointed at, and its words. */
  points: Callout[]
  /** The picture, or a live part. */
  children: React.ReactNode
}
/** Something in the middle, and what its pieces are called in the margins, joined by hairlines, as on a drawing. */
export function Callouts({ label, points, children, className, ...props }: CalloutsProps) {
  const host = React.useRef<HTMLDivElement>(null)
  const thing = React.useRef<HTMLDivElement>(null)
  const [lines, setLines] = React.useState<{ id: string; d: string; x: number; y: number }[]>([])
  const [on, setOn] = React.useState<string | null>(null)
  const seen = React.useRef(points)
  seen.current = points
  React.useLayoutEffect(() => {
    const [box, el] = [host.current, thing.current]
    if (!box || !el) return
    const measure = () => {
      const b = box.getBoundingClientRect()
      // Drawn larger or smaller, a pixel on the screen is not a pixel of ours.
      const k = box.offsetWidth / b.width || 1
      const t = el.getBoundingClientRect()
      setLines(seen.current.flatMap((p) => {
        const words = box.querySelector(`[data-callout="${CSS.escape(p.id)}"]`)
        if (!words) return []
        const w = words.getBoundingClientRect()
        const [x, y] = [(t.left - b.left + (t.width * p.at[0]) / 100) * k, (t.top - b.top + (t.height * p.at[1]) / 100) * k]
        // On a phone the words stand below, and only the numbers join them.
        if (w.top >= t.bottom - 1) return [{ id: p.id, d: "", x, y }]
        const left = w.right <= t.left + 1
        const [fx, fy] = [(left ? w.right - b.left + 10 / k : w.left - b.left - 10 / k) * k, (w.top - b.top) * k + 11]
        return [{ id: p.id, d: `M${fx} ${fy}H${left ? (t.left - b.left) * k - 18 : (t.right - b.left) * k + 18}L${x} ${y}`, x, y }]
      }))
    }
    measure()
    const size = new ResizeObserver(measure)
    size.observe(box)
    size.observe(el)
    return () => size.disconnect()
  }, [points.length])
  const words = (side: "start" | "end") => (
    <ol className={cn("grid content-around gap-6 @3xl:h-full", side === "start" ? "@3xl:order-1 @3xl:text-end" : "@3xl:order-3")}>
      {points.map((p, i) => (p.side ?? (i % 2 ? "end" : "start")) === side && (
        <li key={p.id} data-callout={p.id} onPointerEnter={() => setOn(p.id)} onPointerLeave={() => setOn(null)} className={cn("grid gap-1 transition-opacity duration-150", on && on !== p.id && "opacity-40")}>
          <span className="font-heading text-base leading-snug font-semibold"><span className="me-2 inline-grid size-5 place-items-center bg-foreground font-sans text-[13px] text-background tabular-nums @3xl:hidden">{i + 1}</span>{p.title}</span>
          {p.text && <span className="text-quiet text-pretty">{p.text}</span>}
        </li>
      ))}
    </ol>
  )
  return (
    <figure aria-label={label} data-slot="callouts" className={cn("wrap-anywhere @container min-w-0 text-sm", className)} {...props}>
      <div ref={host} className="relative grid grid-cols-[minmax(0,1fr)] items-center gap-x-12 gap-y-6 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)_minmax(0,1fr)]">
        <div ref={thing} className="min-w-0 @3xl:order-2">{children}</div>
        {words("start")}{words("end")}
        <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
          {lines.map((l) => (
            <g key={l.id} className={cn("transition-opacity duration-150", on && on !== l.id && "opacity-20")}>
              {l.d && <><path d={l.d} fill="none" stroke="var(--background)" strokeWidth="4" /><path d={l.d} fill="none" stroke="var(--foreground)" strokeWidth="1" /></>}
              {l.d ? <rect x={l.x - 4} y={l.y - 4} width="8" height="8" fill="var(--foreground)" stroke="var(--background)" strokeWidth="2" /> : <g><rect x={l.x - 10} y={l.y - 10} width="20" height="20" fill="var(--foreground)" /><text x={l.x} y={l.y + 4.5} textAnchor="middle" fontSize="13" fill="var(--background)">{points.findIndex((p) => p.id === l.id) + 1}</text></g>}
            </g>
          ))}
        </svg>
      </div>
    </figure>
  )
}
