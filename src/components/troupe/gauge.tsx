"use client"

import * as React from "react"
import { useSeen } from "@/hooks/troupe/use-seen"
import { cn } from "@/lib/utils"

export interface GaugeProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Names what is measured. */
  label: string
  /** The reading. */
  value: number
  /** Where the scale begins. */
  min?: number
  /** Where the scale ends. */
  max?: number
  format?: (value: number) => string
  /** From here on it is getting close. Without a limit it is one plain colour. */
  close?: number
  /** From here on it is too much. */
  over?: number
  /** Widest it gets, in pixels. */
  size?: number
}
const COUNT = 41

/** A reading on a half circle. Close and over are said in words as well as shown. */
export function Gauge({ label, value, min = 0, max = 100, format = String, close, over, size = 220, className, style, ...props }: GaugeProps) {
  const { ref, seen } = useSeen<HTMLDivElement>()
  const at = (v: number) => Math.max(0, Math.min(1, (v - min) / (max - min || 1)))
  const word = over !== undefined && value >= over ? "Too much" : close !== undefined && value >= close ? "Getting close" : undefined
  const ink = word === "Too much" ? "text-alarm" : word ? "text-warning" : "text-agent-ink"
  return (
    <div ref={ref} data-slot="gauge" className={cn("w-full text-center text-sm", className)} style={{ maxWidth: size, ...style }} {...props}>
      <div role="meter" aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={`${format(value)}${word ? `, ${word.toLowerCase()}` : ""}`} className="relative">
        <svg viewBox="-100 -100 200 108" aria-hidden className="block w-full">
          {Array.from({ length: COUNT }, (_, i) => {
            const p = i / (COUNT - 1)
            const on = seen && p <= at(value) + 1e-6 && value > min
            const limit = [close, over].some((v) => v !== undefined && Math.abs(at(v) - p) < 0.5 / (COUNT - 1))
            return <rect key={i} x="-2" y={limit ? -100 : -94} width="4" height={limit ? 24 : 18} transform={`rotate(${(p - 0.5) * 180})`} fill="currentColor" style={{ transitionDelay: `${i * 12}ms` }} className={cn("transition-colors duration-100 motion-reduce:transition-none", on ? ink : "text-input", on && "forced-colors:text-[Highlight]")} />
          })}
        </svg>
        <span aria-hidden className="absolute inset-x-0 bottom-0 font-heading text-4xl leading-none font-semibold tabular-nums">{format(value)}</span>
      </div>
      <p className="mt-2 font-medium">{label}</p>
      {word && <p className={ink}>{word}</p>}
    </div>
  )
}
