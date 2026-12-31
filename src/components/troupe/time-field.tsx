"use client"

import * as React from "react"
import { Clock } from "lucide-react"
import { Button } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/troupe/popover"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { inputStyles } from "@/components/troupe/input"
import { cn } from "@/lib/utils"

export interface TimeFieldProps extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** Names the field: "Starts at". */
  label: string
  /** 24 hours, whatever is shown: "09:30". Empty when nothing is set. */
  value: string
  onValueChange: (value: string) => void
  /** 12 shows morning and afternoon. */
  clock?: 12 | 24
  /** Minutes between two times in the list, and for one press of an arrow. */
  step?: number
  /** Earliest time in the list. */
  from?: string
  /** Latest time in the list. */
  to?: string
  disabled?: boolean
}
const two = (n: number) => String(n).padStart(2, "0")
const minutes = (t: string) => { const [h, m] = t.split(":").map(Number); return (h || 0) * 60 + (m || 0) }
const words = (t: number, clock: 12 | 24) => clock === 24 ? `${two(Math.floor(t / 60))}:${two(t % 60)}` : `${Math.floor(t / 60) % 12 || 12}:${two(t % 60)} ${t < 720 ? "am" : "pm"}`

/** A time, typed or picked. Each part answers to the arrow keys and to digits, and moves on by itself. */
export function TimeField({ label, value, onValueChange, clock = 24, step = 15, from = "00:00", to = "23:59", disabled, className, ...props }: TimeFieldProps) {
  const parts = React.useRef<(HTMLSpanElement | null)[]>([])
  const typed = React.useRef({ at: "", digits: "" })
  const set = /^\d{1,2}:\d{2}$/.test(value)
  const now = set ? minutes(value) : null
  const put = (t: number) => { const day = ((t % 1440) + 1440) % 1440; onValueChange(`${two(Math.floor(day / 60))}:${two(day % 60)}`) }
  const [h, m] = [Math.floor((now ?? 0) / 60), (now ?? 0) % 60]
  const put12 = (hour: number) => (clock === 24 ? hour : (hour % 12) + (h >= 12 ? 12 : 0))
  const every = Math.max(1, Math.round(step))
  const keys = (part: "hour" | "minute" | "half", i: number) => (e: React.KeyboardEvent) => {
    if (disabled) return
    const by = part === "hour" ? 60 : part === "half" ? 720 : every
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      const up = e.key === "ArrowUp"
      // From nothing, the first press gives a time that makes sense at a desk.
      if (now === null) put(540)
      else if (part === "minute") put(h * 60 + (((up ? Math.floor(m / every) * every + every : Math.ceil(m / every) * every - every) % 60) + 60) % 60)
      else put(now + (up ? by : -by))
    } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") parts.current[i + (e.key === "ArrowRight" ? 1 : -1)]?.focus()
    else if (e.key === "Backspace" || e.key === "Delete") onValueChange("")
    else if (part === "half" && /^[ap]$/i.test(e.key)) put((h % 12) * 60 + m + (e.key.toLowerCase() === "p" ? 720 : 0))
    else if (part !== "half" && /^\d$/.test(e.key)) {
      if (typed.current.at !== part) typed.current = { at: part, digits: "" }
      const top = part === "minute" ? 59 : clock === 24 ? 23 : 12
      let n = +(typed.current.digits + e.key)
      if (n > top) n = +e.key
      typed.current.digits = String(n)
      put(part === "hour" ? put12(n) * 60 + m : h * 60 + n)
      if (String(n).length === 2 || n * 10 > top) (typed.current = { at: "", digits: "" }), parts.current[i + 1]?.focus()
    } else return
    e.preventDefault()
  }
  const part = (name: "hour" | "minute" | "half", i: number, text: string, value: number, max: number, spoken?: string) => (
    <span
      ref={(el) => void (parts.current[i] = el)} role="spinbutton" tabIndex={disabled ? -1 : 0} aria-disabled={disabled || undefined} aria-label={`${label}, ${name === "half" ? "morning or afternoon" : name}`}
      aria-valuemin={0} aria-valuemax={max} aria-valuenow={now === null ? undefined : value} aria-valuetext={now === null ? "Empty" : (spoken ?? text)}
      onKeyDown={keys(name, i)} onFocus={() => (typed.current = { at: "", digits: "" })}
      className={cn("inline-grid min-h-6 min-w-6 place-items-center rounded-sm px-0.5 outline-none focus:bg-primary focus:text-primary-foreground", now === null && "text-quiet")}
    >{now === null ? (name === "half" ? "am" : "––") : text}</span>
  )
  const [first, last] = [minutes(from), minutes(to)]
  const list = Array.from({ length: Math.max(0, Math.floor((last - first) / every) + 1) }, (_, i) => first + i * every).slice(0, 300)
  return (
    <div role="group" aria-label={label} data-slot="time-field" className={cn(inputStyles, "flex w-fit items-center gap-0.5 pe-1 tabular-nums focus-within:border-ring", disabled && "opacity-50", className)} {...props}>
      {part("hour", 0, clock === 24 ? two(h) : String(h % 12 || 12), h, 23)}
      <span aria-hidden>:</span>
      {part("minute", 1, two(m), m, 59)}
      {clock === 12 && part("half", 2, h < 12 ? "am" : "pm", h < 12 ? 0 : 1, 1, h < 12 ? "morning" : "afternoon")}
      <Popover>
        <PopoverTrigger asChild><IconButton label="Choose from a list" size="icon-sm" disabled={disabled} className="ms-2"><Clock aria-hidden /></IconButton></PopoverTrigger>
        <PopoverContent align="end" aria-label={label} className="w-36 p-1">
          <ScrollArea label="Times" className="h-56" viewportRef={(el) => { const on = el?.querySelector<HTMLElement>("[aria-pressed=true]"); if (el && on) el.scrollTop = on.offsetTop - 90 }}>
            <div className="grid pe-2">{list.map((t) => <PopoverClose asChild key={t}><Button variant="ghost" size="sm" aria-pressed={t === now} onClick={() => put(t)} className={cn("justify-start font-normal tabular-nums", t === now && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground")}>{words(t, clock)}</Button></PopoverClose>)}</div>
          </ScrollArea>
        </PopoverContent>
      </Popover>
    </div>
  )
}
