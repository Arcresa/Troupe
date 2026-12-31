"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface TickerProps extends React.ComponentProps<"span"> {
  value: number
  format?: (n: number) => string
}
/** A number whose digits turn over like a counter. Only the digits that change move, so people see how much it changed. */
export function Ticker({ value, format = (n) => n.toLocaleString("en"), className, ...props }: TickerProps) {
  const text = format(value)
  const [first] = React.useState(text)
  const [moved, setMoved] = React.useState(false)
  if (!moved && text !== first) setMoved(true)
  const last = React.useRef(value)
  const up = value >= last.current
  React.useEffect(() => void (last.current = value), [value])
  const signs = [...text]
  return (
    <span data-slot="ticker" className={cn("inline-flex whitespace-pre tabular-nums", className)} {...props}>
      <span className="sr-only">{text}</span>
      {/* Counted from the end, so that ones stay under ones when a number grows. */}
      {signs.map((c, i) => <span key={signs.length - i} aria-hidden className="inline-grid overflow-hidden"><span key={c} className={moved ? "tp-tick" : undefined} style={{ "--tp-tick-from": up ? "0.9em" : "-0.9em", "--i": signs.length - i } as React.CSSProperties}>{c}</span></span>)}
    </span>
  )
}
