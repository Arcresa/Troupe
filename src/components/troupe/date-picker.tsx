"use client"

import * as React from "react"
import { CalendarDays } from "lucide-react"
import { Button, focusRing } from "@/components/troupe/button"
import { Calendar, fromDay, toDay, type CalendarProps, type Day, type DayRange } from "@/components/troupe/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/troupe/popover"
import { cn } from "@/lib/utils"

type Rest = Omit<CalendarProps, "mode" | "value" | "onValueChange" | "className">
export type DatePickerProps = Rest & {
  /** Names the field: "Due". */
  label: string
  placeholder?: string
  disabled?: boolean
  className?: string
  id?: string
  "aria-describedby"?: string
  "aria-invalid"?: true
} & ({ mode?: "single"; value: Day | null; onValueChange: (day: Day) => void; /** Days people often want, such as "In a week". */ shortcuts?: { label: string; day: Day }[] } | { mode: "range"; value: DayRange | null; onValueChange: (range: DayRange) => void; shortcuts?: undefined })

/** A date, or a first and last day. The field says the date in full, in the reader's own language. */
export function DatePicker(props: DatePickerProps) {
  const { label, placeholder = "Choose a date", disabled, className, id, "aria-describedby": by, "aria-invalid": bad, min, max, isDisabled, marks, weekStart, locale, today } = props
  const shared: Rest = { min, max, isDisabled, marks, weekStart, locale, today }
  const [open, setOpen] = React.useState(false)
  const one = props.mode === "range" ? null : props
  const span = props.mode === "range" ? props : null
  const f = new Intl.DateTimeFormat(props.locale, { dateStyle: "medium" })
  const text = props.mode === "range" ? props.value && (props.value.to ? f.formatRange(fromDay(props.value.from), fromDay(props.value.to)) : `From ${f.format(fromDay(props.value.from))}`) : props.value && f.format(fromDay(props.value))
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger id={id} disabled={disabled} aria-label={`${label}: ${text || placeholder}`} aria-describedby={by} aria-invalid={bad} data-slot="date-picker" className={cn("tp-press flex h-10 w-full min-w-0 items-center justify-between gap-3 rounded-lg border border-input/80 bg-background px-3.5 text-start text-sm hover:border-input disabled:opacity-50 aria-invalid:border-2 aria-invalid:border-destructive", !text && "text-quiet", focusRing, className)}>
        <span className="truncate">{text || placeholder}</span><CalendarDays aria-hidden className="size-4 shrink-0 text-quiet" />
      </PopoverTrigger>
      <PopoverContent align="start" aria-label={label} className="flex w-auto flex-wrap gap-4 p-3">
        {one?.shortcuts && <div className="grid content-start gap-0.5 sm:border-e sm:border-border sm:pe-3">{one.shortcuts.map((s) => <Button variant="bare" key={s.label} onClick={() => (one.onValueChange(s.day), setOpen(false))} className={cn("rounded-md px-3 py-2 text-start text-sm hover:bg-accent", focusRing)}>{s.label}</Button>)}</div>}
        {span && <Calendar {...shared} mode="range" label={label} value={span.value} onValueChange={(v) => (span.onValueChange(v), v.to && setOpen(false))} />}
        {one && <Calendar {...shared} label={label} value={one.value} onValueChange={(d) => (one.onValueChange(d), setOpen(false))} />}
      </PopoverContent>
    </Popover>
  )
}
export { fromDay, toDay }
