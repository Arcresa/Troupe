"use client"

import * as React from "react"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface ScrubNumberProps extends Omit<React.ComponentProps<"span">, "onChange" | "children"> {
  /** What the number is: "Height of the roof". */
  label: string
  value: number
  /** Called while it changes. */
  onValueChange: (value: number) => void
  /** The lowest it goes. */
  min: number
  /** The highest it goes. */
  max: number
  /** How much one step is. */
  step?: number
  /** How it is written in the sentence: 14.6 becomes "14.6 metres". */
  format?: (value: number) => string
}
/** A number in the middle of a sentence that can be pulled. Drag it sideways, or use the arrow keys. */
export function ScrubNumber({ label, value, onValueChange, min, max, step = 1, format = String, className, ...props }: ScrubNumberProps) {
  const from = React.useRef<{ x: number; value: number } | null>(null)
  const [held, setHeld] = React.useState(false)
  const put = (v: number) => {
    // Counted in steps, so that 0.1 and 0.2 stay what they are.
    const next = Math.min(max, Math.max(min, +(Math.round((v - min) / step) * step + min).toFixed(6)))
    if (next !== value) onValueChange(next)
  }
  const KEYS: Record<string, number> = { ArrowRight: value + step, ArrowUp: value + step, ArrowLeft: value - step, ArrowDown: value - step, PageUp: value + step * 10, PageDown: value - step * 10, Home: min, End: max }
  return (
    <span
      role="slider" tabIndex={0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={format(value)} data-slot="scrub-number" data-held={held || undefined}
      className={cn("relative inline-block cursor-ew-resize touch-pan-y rounded-sm px-1 pb-[0.12em] font-semibold whitespace-nowrap text-agent-ink tabular-nums select-none hover:bg-agent-soft data-held:bg-agent-soft", focusRing, className)}
      onPointerDown={(e) => { if (e.button) return; from.current = { x: e.clientX, value }; setHeld(true); e.currentTarget.setPointerCapture(e.pointerId) }}
      onPointerMove={(e) => { const f = from.current; if (f) put(f.value + Math.round((e.clientX - f.x) / 6) * step * (e.shiftKey ? 5 : 1)) }}
      onPointerUp={() => ((from.current = null), setHeld(false))} onPointerCancel={() => ((from.current = null), setHeld(false))}
      onKeyDown={(e) => e.key in KEYS && (e.preventDefault(), put(KEYS[e.key]))}
      {...props}
    >
      {format(value)}
      <span aria-hidden className="absolute inset-x-1 bottom-0 h-[3px] text-agent-line"><span className="absolute inset-0 bg-current [mask:repeating-linear-gradient(90deg,#000_0_3px,#0000_3px_6px)]" /><span className="absolute inset-y-0 start-0 bg-agent-ink" style={{ width: `${((value - min) / (max - min || 1)) * 100}%` }} /></span>
    </span>
  )
}
