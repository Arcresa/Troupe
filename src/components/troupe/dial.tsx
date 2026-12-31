"use client"

import * as React from "react"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface DialProps extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** Names what it turns: "Creativity". */
  label: string
  value: number
  onValueChange: (value: number) => void
  /** Smallest value. */
  min?: number
  /** Largest value. */
  max?: number
  /** How much one press of an arrow key changes. */
  step?: number
  /** Width in pixels. */
  size?: number
  /** Turns the number into words. */
  format?: (value: number) => string
  /** Marks round the edge. */
  marks?: number
  disabled?: boolean
}
const SWEEP = 270

/** A knob to turn. Drag round it or up and down, scroll with the arrow keys, Home and End. */
export function Dial({ label, value, onValueChange, min = 0, max = 100, step = 1, size = 120, format = String, marks = 28, disabled, className, style, ...props }: DialProps) {
  const from = React.useRef<{ angle: number; value: number } | null>(null)
  const span = max - min || 1
  const tidy = (v: number) => +Math.max(min, Math.min(max, min + Math.round((v - min) / step) * step)).toFixed(6)
  const part = Math.max(0, Math.min(1, (value - min) / span))
  const angle = (e: React.PointerEvent) => { const b = e.currentTarget.getBoundingClientRect(); return (Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180) / Math.PI }
  const go = (v: number) => tidy(v) !== value && onValueChange(tidy(v))
  const count = Math.max(2, Math.min(80, Math.round(marks)))
  return (
    <div data-slot="dial" className={cn("inline-grid justify-items-center gap-1 text-sm", disabled && "opacity-50", className)} style={style} {...props}>
      <div
        role="slider" tabIndex={disabled ? -1 : 0} aria-label={label} aria-disabled={disabled || undefined} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={format(value)}
        className={cn("relative touch-none rounded-full select-none", !disabled && "cursor-grab active:cursor-grabbing", focusRing)} style={{ width: size, height: size }}
        onPointerDown={(e) => { if (disabled) return; e.currentTarget.setPointerCapture(e.pointerId); from.current = { angle: angle(e), value } }}
        onPointerMove={(e) => {
          if (!from.current) return
          // Small turns add up, so it never jumps when the hand passes the gap at the bottom.
          const a = angle(e)
          const turned = ((a - from.current.angle + 540) % 360) - 180
          const next = Math.max(min, Math.min(max, from.current.value + (turned / SWEEP) * span))
          from.current = { angle: a, value: next }
          go(next)
        }}
        onPointerUp={() => (from.current = null)} onPointerCancel={() => (from.current = null)}
        onKeyDown={(e) => {
          if (disabled) return
          const to = { ArrowUp: value + step, ArrowRight: value + step, ArrowDown: value - step, ArrowLeft: value - step, PageUp: value + span / 10, PageDown: value - span / 10, Home: min, End: max }[e.key]
          if (to !== undefined) (e.preventDefault(), go(to))
        }}
      >
        <svg viewBox="-50 -50 100 100" aria-hidden className="size-full">
          {Array.from({ length: count }, (_, i) => { const on = i / (count - 1) <= part + 1e-6; return <rect key={i} x="-1.4" y={on ? -48 : -46} width="2.8" height={on ? 7 : 4} transform={`rotate(${(i / (count - 1) - 0.5) * SWEEP})`} fill="currentColor" className={on ? "text-agent-ink forced-colors:text-[Highlight]" : "text-input"} /> })}
          <circle r="35" className="fill-card stroke-foreground" strokeWidth="1.5" />
          <rect x="-1.75" y="-33" width="3.5" height="11" transform={`rotate(${(part - 0.5) * SWEEP})`} className="fill-foreground" />
        </svg>
        <span aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center font-heading font-semibold tabular-nums" style={{ fontSize: Math.max(13, size * 0.17) }}>{format(value)}</span>
      </div>
      <span aria-hidden className="text-muted-foreground">{label}</span>
    </div>
  )
}
