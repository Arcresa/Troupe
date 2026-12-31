"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { IconButton } from "@/components/troupe/icon-button"
import { Button, focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

/** A day as people write it in data: "2027-01-08". No time and no time zone, so it never slips. */
export type Day = string
export interface DayRange { from: Day; to?: Day }

const pad = (n: number) => String(n).padStart(2, "0")
export const toDay = (d: Date): Day => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
/** Noon, so that a change to summer time can't move it to another day. */
export const fromDay = (day: Day) => { const [y, m, d] = day.split("-").map(Number); return new Date(y, m - 1, d, 12) }
const add = (day: Day, n: number) => { const d = fromDay(day); d.setDate(d.getDate() + n); return toDay(d) }
const addMonths = (day: Day, n: number) => { const d = fromDay(day); const want = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(want, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return toDay(d) }

interface Shared {
  /** The first and last day that can be chosen. */
  min?: Day
  max?: Day
  /** Days that can't be chosen, such as holidays. */
  isDisabled?: (day: Day) => boolean
  /** Days with something on them, and what it is. Shown as a square and read out. */
  marks?: Record<Day, string>
  /** 0 is Sunday, 1 is Monday. */
  weekStart?: 0 | 1 | 6
  /** For names of months and days. The browser's own when left out. */
  locale?: string
  today?: Day
  label?: string
  className?: string
}
export type CalendarProps = Shared & ({ mode?: "single"; value: Day | null; onValueChange: (day: Day) => void } | { mode: "range"; value: DayRange | null; onValueChange: (range: DayRange) => void })

/** A month to choose from. One tab stop; arrow keys move by day and week, Page Up and Page Down by month. */
export function Calendar(props: CalendarProps) {
  const { min, max, isDisabled, marks, weekStart = 1, locale, today = toDay(new Date()), label = "Calendar", className } = props
  const first = props.mode === "range" ? props.value?.from : props.value
  const [at, setAt] = React.useState<Day>(first ?? today)
  const [turn, setTurn] = React.useState(0)
  const [over, setOver] = React.useState<Day | null>(null)
  const grid = React.useRef<HTMLTableElement>(null)
  const id = React.useId()
  const month = fromDay(at)
  const start = new Date(month.getFullYear(), month.getMonth(), 1, 12)
  const lead = (start.getDay() - weekStart + 7) % 7
  const days = Array.from({ length: 42 }, (_, i) => add(toDay(start), i - lead))
  const weeks = Array.from({ length: 6 }, (_, w) => days.slice(w * 7, w * 7 + 7)).filter((w) => w.some((d) => d.slice(0, 7) === at.slice(0, 7)))
  const off = (d: Day) => Boolean((min && d < min) || (max && d > max) || isDisabled?.(d))
  const long = new Intl.DateTimeFormat(locale, { dateStyle: "full" })
  const range = props.mode === "range" ? props.value : null
  const end = range?.to ?? (range && over && over > range.from ? over : undefined)
  const go = (to: Day, focus = true) => {
    const d = min && to < min ? min : max && to > max ? max : to
    if (d.slice(0, 7) !== at.slice(0, 7)) setTurn(d > at ? 1 : -1)
    setAt(d)
    if (focus) requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>("[tabindex='0']")?.focus())
  }
  const choose = (d: Day) => {
    if (off(d)) return
    setAt(d)
    if (props.mode !== "range") return props.onValueChange(d)
    const v = props.value
    props.onValueChange(v && !v.to && d >= v.from ? { from: v.from, to: d } : { from: d })
  }
  const on = (d: Day) => (props.mode === "range" ? d === range?.from || d === range?.to : d === props.value)
  return (
    <div role="group" aria-label={label} data-slot="calendar" className={cn("w-fit min-w-0 select-none", className)}>
      <div className="flex items-center justify-between gap-2 pb-2">
        <IconButton label="Month before" disabled={Boolean(min && at.slice(0, 7) <= min.slice(0, 7))} onClick={() => go(addMonths(at, -1), false)}><ChevronLeft className="rtl:rotate-180" /></IconButton>
        <p id={id} aria-live="polite" className="text-sm font-medium">{new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(month)}</p>
        <IconButton label="Next month" disabled={Boolean(max && at.slice(0, 7) >= max.slice(0, 7))} onClick={() => go(addMonths(at, 1), false)}><ChevronRight className="rtl:rotate-180" /></IconButton>
      </div>
      <table
        key={at.slice(0, 7)} ref={grid} role="grid" aria-labelledby={id} className={cn("border-collapse text-sm", turn !== 0 && "tp-arrive")} onPointerLeave={() => setOver(null)}
        onKeyDown={(e) => {
          const rtl = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1
          const day = (fromDay(at).getDay() - weekStart + 7) % 7
          const to = { ArrowLeft: () => add(at, -rtl), ArrowRight: () => add(at, rtl), ArrowUp: () => add(at, -7), ArrowDown: () => add(at, 7), Home: () => add(at, -day), End: () => add(at, 6 - day), PageUp: () => addMonths(at, e.shiftKey ? -12 : -1), PageDown: () => addMonths(at, e.shiftKey ? 12 : 1) }[e.key]
          if (to) (e.preventDefault(), go(to()))
        }}
      >
        <thead><tr>{days.slice(0, 7).map((d) => <th key={d} scope="col" abbr={new Intl.DateTimeFormat(locale, { weekday: "long" }).format(fromDay(d))} className="size-9 text-center text-[13px] font-normal text-quiet">{new Intl.DateTimeFormat(locale, { weekday: "narrow" }).format(fromDay(d))}</th>)}</tr></thead>
        <tbody>
          {weeks.map((w) => (
            <tr key={w[0]}>
              {w.map((d) => {
                const inside = d.slice(0, 7) === at.slice(0, 7)
                const between = Boolean(range && end && d >= range.from && d <= end)
                return (
                  <td key={d} role="gridcell" aria-selected={on(d) || between} className={cn("p-0", between && "bg-secondary")}>
                    {inside && (
                      <Button variant="bare"
                        type="button" tabIndex={d === at ? 0 : -1} aria-disabled={off(d) || undefined} aria-current={d === today ? "date" : undefined} aria-label={`${long.format(fromDay(d))}${marks?.[d] ? `, ${marks[d]}` : ""}`}
                        onClick={() => choose(d)} onPointerEnter={() => range && !range.to && setOver(d)}
                        className={cn("tp-press relative grid size-9 place-items-center rounded-md tabular-nums hover:bg-accent aria-disabled:text-quiet aria-disabled:line-through aria-disabled:opacity-60", focusRing, "focus-visible:z-1 focus-visible:-outline-offset-2", d === today && "font-semibold underline underline-offset-4", on(d) && "bg-primary text-primary-foreground hover:bg-primary forced-colors:outline-2")}
                      >
                        {fromDay(d).getDate()}
                        {marks?.[d] && <span aria-hidden className={cn("absolute bottom-1 size-1", on(d) ? "bg-primary-foreground" : "bg-ring")} />}
                      </Button>
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
