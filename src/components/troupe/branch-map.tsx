"use client"

import * as React from "react"
import { Button, focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface Turn {
  id: string
  /** The turn it follows. The first one has none. */
  after?: string
  /** What was asked or answered, in a line. */
  title: string
  /** Who said it: "You", "Nadia". */
  by?: string
  /** What came of this way: "14.6 m, too dark". */
  note?: string
}
export interface BranchMapProps extends Omit<React.ComponentProps<"nav">, "children"> {
  /** Names it for screen readers. */
  label: string
  /** Every turn, each with the one it follows. */
  turns: Turn[]
  /** Where people are. Everything on the way there is drawn strong. */
  value: string
  onValueChange: (id: string) => void
}
const [LANE, ROW] = [22, 56]
/** A conversation with more than one way through it. Go back to any turn and try something else; nothing that was said is lost. */
export function BranchMap({ label, turns, value, onValueChange, className, ...props }: BranchMapProps) {
  const next = (id?: string) => turns.filter((t) => t.after === id)
  // The first way goes straight on in its lane, every other one gets a lane of its own.
  const rows: { turn: Turn; lane: number }[] = []
  let lanes = 0
  const walk = (t: Turn, lane: number) => {
    rows.push({ turn: t, lane })
    const [first, ...others] = next(t.id)
    others.forEach((o) => walk(o, ++lanes))
    if (first) walk(first, lane)
  }
  next(undefined).forEach((t, i) => walk(t, i ? ++lanes : 0))
  const at = new Map(rows.map((r, i) => [r.turn.id, { ...r, i }]))
  const way = new Set<string>()
  for (let t = at.get(value)?.turn; t; t = t.after ? at.get(t.after)?.turn : undefined) way.add(t.id)
  const place = (id: string): [number, number] => [at.get(id)!.lane * LANE + 13, at.get(id)!.i * ROW + ROW / 2]
  const line = ({ turn }: { turn: Turn }) => {
    if (!turn.after || !at.has(turn.after)) return null
    const [[x1, y1], [x2, y2]] = [place(turn.after), place(turn.id)]
    const on = way.has(turn.id)
    return <path key={turn.id} d={x1 === x2 ? `M${x1} ${y1}V${y2}` : `M${x1} ${y1}V${y1 + ROW / 2}H${x2}V${y2}`} fill="none" stroke={on ? "var(--foreground)" : "var(--input)"} strokeWidth={on ? 2.5 : 1.5} strokeDasharray={on ? undefined : "3 3"} />
  }
  const wide = (lanes + 1) * LANE + 8
  return (
    <nav aria-label={label} data-slot="branch-map" className={cn("wrap-anywhere relative min-w-0 text-sm", className)} {...props}>
      <svg aria-hidden width={wide} height={rows.length * ROW} className="absolute top-0 left-0 rtl:right-0 rtl:left-auto rtl:-scale-x-100">
        {[...rows].sort((a, b) => +way.has(a.turn.id) - +way.has(b.turn.id)).map(line)}
        {rows.map(({ turn }) => { const [x, y] = place(turn.id); const here = turn.id === value; const s = here ? 14 : 8; return <rect key={turn.id} x={x - s / 2} y={y - s / 2} width={s} height={s} fill={here ? "var(--ring)" : way.has(turn.id) ? "var(--foreground)" : "var(--background)"} stroke={way.has(turn.id) ? "var(--background)" : "var(--input)"} strokeWidth="2" /> })}
      </svg>
      <ol>
        {rows.map(({ turn }) => (
          <li key={turn.id} style={{ height: ROW, paddingInlineStart: wide }}>
            <Button variant="bare" aria-current={turn.id === value ? "step" : undefined} onClick={() => onValueChange(turn.id)} className={cn("grid h-full w-full content-center rounded-md px-3 text-start transition-colors hover:bg-accent", focusRing, "focus-visible:-outline-offset-2", way.has(turn.id) ? "text-foreground" : "text-quiet", turn.id === value && "bg-secondary")}>
              <span className="truncate font-medium">{turn.title}</span>
              {(turn.by || turn.note) && <span className="truncate text-[13px] text-quiet">{[turn.by, turn.note].filter(Boolean).join(", ")}</span>}
            </Button>
          </li>
        ))}
      </ol>
    </nav>
  )
}
