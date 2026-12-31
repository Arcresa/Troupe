"use client"

import * as React from "react"
import { Ticker } from "@/components/troupe/ticker"
import { cn } from "@/lib/utils"

export interface CountdownProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** What happens then: "Tender closes". */
  label: string
  /** When, as a date or as text such as "2027-01-15T12:00". */
  until: Date | string
  /** The smallest unit that is shown. */
  down?: "seconds" | "minutes" | "hours" | "days"
  /** Said when the time has come. */
  done?: string
  /** Called once, when the time has come. */
  onDone?: () => void
  size?: "sm" | "lg"
}
const UNITS = [["days", 86400], ["hours", 3600], ["minutes", 60], ["seconds", 1]] as const

/** Time that is left. Screen readers hear it when they ask, not every second. */
export function Countdown({ label, until, down = "seconds", done = "It is time", onDone, size = "lg", className, ...props }: CountdownProps) {
  const end = +new Date(until)
  const [now, setNow] = React.useState<number | null>(null)
  const tell = React.useRef(onDone)
  tell.current = onDone
  React.useEffect(() => {
    let t: ReturnType<typeof setTimeout>
    const tick = () => {
      const n = Date.now()
      setNow(n)
      if (n >= end) return tell.current?.()
      // Wakes just after the next full second.
      t = setTimeout(tick, ((end - n) % 1000) + 8)
    }
    tick()
    return () => clearTimeout(t)
  }, [end])
  const left = now === null ? 0 : Math.max(0, Math.ceil((end - now) / 1000))
  const shown = UNITS.slice(0, UNITS.findIndex(([u]) => u === down) + 1)
  let rest = left
  const parts = shown.map(([unit, long]) => { const n = Math.floor(rest / long); rest -= n * long; return { unit, n } })
  // Nothing is gained from "0 days".
  const from = Math.min(parts.length - 1, Math.max(0, parts.findIndex((p) => p.n > 0)))
  const over = now !== null && left <= 0
  return (
    <div data-slot="countdown" className={cn("inline-grid gap-1.5", className)} {...props}>
      <p className={cn("text-muted-foreground", size === "sm" && "text-sm")}>{label}</p>
      {over ? <p role="status" className={cn("tp-stamp font-heading font-semibold", size === "lg" ? "text-4xl" : "text-xl")}>{done}</p> : (
        <div role="timer" aria-label={`${label}: ${parts.slice(from).filter((p, i) => p.n || !i).map((p) => `${p.n} ${p.n === 1 ? p.unit.slice(0, -1) : p.unit}`).join(", ")}`} className="flex gap-px">
          {parts.slice(from).map(({ unit, n }) => (
            <span key={unit} aria-hidden className={cn("grid justify-items-center border border-border bg-card", size === "lg" ? "min-w-16 px-2 py-2.5 sm:min-w-20 sm:px-3" : "min-w-13 px-2 py-1.5")}>
              <span className={cn("font-heading leading-none font-semibold tabular-nums", size === "lg" ? "text-4xl" : "text-xl")}>{now === null ? "––" : <Ticker value={n} format={(v) => (unit === "days" ? String(v) : String(v).padStart(2, "0"))} />}</span>
              <span className="pt-1.5 text-[13px] leading-none text-quiet">{n === 1 ? unit.slice(0, -1) : unit}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
