"use client"

import * as React from "react"
import { NumberField } from "@/components/troupe/number-field"
import { ScrollRegion } from "@/components/troupe/scroll-region"
import { StateMark } from "@/components/troupe/state-mark"
import { groupBy } from "@/lib/troupe/group"
import { cn } from "@/lib/utils"

export interface RoomLine {
  id: string
  name: string
  group: string
  /** How many of these the brief asks for. */
  count: number
  /** How large each should be, in the schedule's unit. */
  target: number
  /** The area that is really drawn, all of them together. Leave it out when nothing is drawn yet. */
  drawn?: number
}
export interface AreaScheduleProps extends React.ComponentProps<"div"> {
  label?: string
  rooms: RoomLine[]
  /** Makes the brief's numbers editable. */
  onRoomChange?: (id: string, change: Partial<Pick<RoomLine, "count" | "target">>) => void
  unit?: string
  /** How far off is still fine, as a share: 0.05 is 5%. */
  tolerance?: number
}
const n = (v: number) => Math.round(v).toLocaleString("en")
/** The brief against the drawing, room by room. Says where area is missing, and how much. */
export function AreaSchedule({ label = "Area schedule", rooms, onRoomChange, unit = "m²", tolerance = 0.05, className, ...props }: AreaScheduleProps) {
  const groups = [...groupBy(rooms, (r) => r.group)]
  const asked = (rs: RoomLine[]) => rs.reduce((s, r) => s + r.count * r.target, 0)
  const drawn = (rs: RoomLine[]) => rs.reduce((s, r) => s + (r.drawn ?? 0), 0)
  const gap = (want: number, have: number | undefined) => {
    if (have === undefined) return <span className="text-quiet">Not drawn</span>
    const off = have - want
    const fine = Math.abs(off) <= want * tolerance
    return <span className={cn("inline-flex items-center justify-end gap-1.5", fine ? "text-quiet" : off < 0 ? "font-medium text-alarm" : "font-medium text-warning")}>{off > 0 ? "+" : off < 0 ? "−" : ""}{n(Math.abs(off))}<StateMark size={12} state={fine ? "done" : off < 0 ? "error" : "waiting"} /><span className="sr-only">{fine ? ", close enough" : off < 0 ? ", too small" : ", larger than asked"}</span></span>
  }
  const cell = "px-3 py-1.5 text-end tabular-nums"
  return (
    <div data-slot="area-schedule" className={cn("min-w-0", className)} {...props}>
      <ScrollRegion label={label} className="rounded-lg border border-border">
        <table className="w-full min-w-xl border-separate border-spacing-0 text-sm">
          <caption className="sr-only">{label}, in {unit}</caption>
          <thead><tr className="[&>th]:border-b [&>th]:border-border [&>th]:bg-muted [&>th]:px-3 [&>th]:py-2 [&>th]:text-end [&>th]:text-[13px] [&>th]:font-medium [&>th]:whitespace-nowrap [&>th]:text-quiet"><th scope="col" className="text-start!">Room</th><th scope="col">Number</th><th scope="col">Each, {unit}</th><th scope="col">Asked for</th><th scope="col">Drawn</th><th scope="col">Difference</th></tr></thead>
          {groups.map(([group, rs]) => (
            <tbody key={group}>
              <tr><th scope="rowgroup" colSpan={3} className="px-3 pt-4 pb-1.5 text-start font-semibold">{group}</th><td className={cn(cell, "pt-4 font-medium")}>{n(asked(rs))}</td><td className={cn(cell, "pt-4 font-medium")}>{n(drawn(rs))}</td><td className={cn(cell, "pt-4")}>{gap(asked(rs), drawn(rs))}</td></tr>
              {rs.map((r) => (
                <tr key={r.id} className="hover:bg-muted [&>*]:border-t [&>*]:border-border">
                  <th scope="row" className="px-3 py-1.5 ps-6 text-start font-normal">{r.name}</th>
                  <td className={cell}>{onRoomChange ? <NumberField label={`Number of ${r.name}`} value={r.count} min={0} onValueChange={(v) => onRoomChange(r.id, { count: v ?? 0 })} className="h-8 w-28" /> : r.count}</td>
                  <td className={cell}>{onRoomChange ? <NumberField label={`Area of each ${r.name}`} value={r.target} min={0} step={5} digits={0} onValueChange={(v) => onRoomChange(r.id, { target: v ?? 0 })} className="h-8 w-32" /> : n(r.target)}</td>
                  <td className={cell}>{n(r.count * r.target)}</td><td className={cell}>{r.drawn === undefined ? "" : n(r.drawn)}</td><td className={cell}>{gap(r.count * r.target, r.drawn)}</td>
                </tr>
              ))}
            </tbody>
          ))}
          <tfoot><tr className="[&>*]:border-t [&>*]:border-foreground [&>*]:bg-muted [&>*]:font-semibold"><th scope="row" colSpan={3} className="px-3 py-2.5 text-start">Total</th><td className={cell}>{n(asked(rooms))}</td><td className={cell}>{n(drawn(rooms))}</td><td className={cell}>{gap(asked(rooms), drawn(rooms))}</td></tr></tfoot>
        </table>
      </ScrollRegion>
    </div>
  )
}
