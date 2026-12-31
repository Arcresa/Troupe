import * as React from "react"
import { cn } from "@/lib/utils"

export interface ProgressRingProps extends React.ComponentProps<"div"> {
  /** Names what goes on: "Checking the drawings". */
  label: string
  value: number
  /** What the value is out of. */
  max?: number
  /** Width in pixels. */
  size?: number
  /** How many dots go round. */
  dots?: number
  /** Stands in the middle. The share in percent when left out. */
  children?: React.ReactNode
}

/** How far something is, as a ring of squares that fill up one by one. */
export function ProgressRing({ label, value, max = 100, size = 96, dots = 24, children, className, style, ...props }: ProgressRingProps) {
  const part = Math.max(0, Math.min(1, value / (max || 1)))
  const n = Math.max(6, Math.min(72, Math.round(dots)))
  const side = Math.min(9, (Math.PI * 88) / n * 0.62)
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} data-slot="progress-ring" className={cn("relative inline-grid shrink-0 place-items-center", className)} style={{ width: size, height: size, ...style }} {...props}>
      <svg viewBox="-50 -50 100 100" aria-hidden className="absolute inset-0 size-full">
        {Array.from({ length: n }, (_, i) => {
          const on = i / n < part - 1e-6
          const next = !on && part < 1 && i === Math.ceil(part * n - 1e-6)
          return <rect key={i} x={-side / 2} y={-48} width={side} height={side} transform={`rotate(${(i / n) * 360})`} fill="currentColor" className={cn("transition-colors duration-200", on ? "text-agent-ink forced-colors:text-[Highlight]" : next && part > 0 ? "tp-dot text-agent-ink" : "text-input")} />
        })}
      </svg>
      <span aria-hidden={children ? undefined : true} className="font-heading font-semibold tabular-nums" style={{ fontSize: Math.max(12, size * 0.21) }}>{children ?? `${Math.round(part * 100)}%`}</span>
    </div>
  )
}
