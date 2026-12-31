import * as React from "react"
import { cn } from "@/lib/utils"

export interface ActivityGridProps extends React.ComponentProps<"figure"> {
  /** Says what is counted: "Tasks finished". */
  label: string
  /** One number for each day, oldest first. The last one is today. */
  days: number[]
  /** Defaults to the reader's clock. */
  today?: Date
  /** What one is called: "task". */
  unit?: string
}
const SIZE = [3, 5, 7, 10, 13]
/** Half a year of work at a glance. A busy day is a large square, a quiet one a dot, so it reads without colour. */
export function ActivityGrid({ label, days, today = new Date(), unit = "task", className, ...props }: ActivityGridProps) {
  const top = Math.max(1, ...days)
  const total = days.reduce((a, b) => a + b, 0)
  const date = (i: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - (days.length - 1 - i))
  // Weeks begin on Monday.
  const lead = days.length ? (date(0).getDay() + 6) % 7 : 0
  const weeks = Math.ceil((lead + days.length) / 7)
  const best = days.indexOf(Math.max(...days, 0))
  const word = (n: number) => `${n.toLocaleString("en")} ${unit}${n === 1 ? "" : "s"}`
  const heads: [number, string][] = []
  days.forEach((_, i) => { const d = date(i); if (d.getDate() === 1) heads.push([Math.floor((lead + i) / 7), d.toLocaleDateString("en", { month: "short" })]) })
  return (
    <figure data-slot="activity-grid" className={cn("min-w-0 text-sm", className)} {...props}>
      <figcaption className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4"><span className="font-medium">{label}</span><span className="text-[13px] text-quiet">{word(total)}</span></figcaption>
      <svg viewBox={`0 0 ${weeks * 16} ${7 * 16 + 18}`} role="img" aria-label={`${label}: ${word(total)} in ${days.length} days.${total ? ` The most in one day was ${word(days[best])}, on ${date(best).toLocaleDateString("en", { day: "numeric", month: "long" })}.` : ""}`} className="block w-full" shapeRendering="crispEdges">
        {heads.map(([w, m]) => <text key={w} x={w * 16} y="10" fontSize="9" fill="var(--quiet)">{m}</text>)}
        {days.map((n, i) => {
          const [w, d] = [Math.floor((lead + i) / 7), (lead + i) % 7]
          const s = n <= 0 ? SIZE[0] : SIZE[Math.min(4, 1 + Math.floor((n / top) * 3.99))]
          return <rect key={i} x={w * 16 + (14 - s) / 2} y={18 + d * 16 + (14 - s) / 2} width={s} height={s} className={n > 0 ? "fill-agent-ink forced-colors:fill-[Highlight]" : "fill-input"}><title>{`${date(i).toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short" })}: ${word(n)}`}</title></rect>
        })}
      </svg>
      <p aria-hidden className="mt-2 flex items-center justify-end gap-1.5 text-[13px] text-quiet">Quiet{SIZE.map((s, i) => <span key={s} className={cn("inline-block", i ? "bg-agent-ink" : "bg-input")} style={{ width: s, height: s }} />)}Busy</p>
    </figure>
  )
}
