"use client"

import * as React from "react"
import { RadioGroup as R } from "radix-ui"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface RatingProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "dir" | "onChange"> {
  /** What is rated: "How good was this plan?" */
  label: string
  value: number
  /** Without it, the rating can only be read. */
  onValueChange?: (value: number) => void
  /** How many squares. */
  max?: number
  /** Words for every step, from the lowest up. The chosen one is written beside the squares. */
  words?: string[]
  size?: "sm" | "md" | "lg"
  disabled?: boolean
}
const SIZE = { sm: "size-4", md: "size-7", lg: "size-10" }

/** A number of squares, filled with dots that get denser. Read only, it can show parts of a square. */
export function Rating({ label, value, onValueChange, max = 5, words, size = "md", disabled, className, ...props }: RatingProps) {
  const [over, setOver] = React.useState(0)
  const steps = Array.from({ length: Math.max(1, Math.round(max)) }, (_, i) => i + 1)
  const now = over || value
  const square = (n: number) => {
    const full = Math.max(0, Math.min(1, now - n + 1))
    return (
      <span aria-hidden className={cn("relative block border border-input transition-colors", SIZE[size], full > 0 && "border-agent-ink")}>
        <span className="absolute inset-y-0 start-0 bg-agent-ink transition-[width] duration-200 ease-[steps(4)] motion-reduce:transition-none forced-colors:bg-[Highlight]" style={{ width: `${full * 100}%` }} />
      </span>
    )
  }
  const word = words?.[Math.round(now) - 1]
  if (!onValueChange) return <div role="img" aria-label={`${label}: ${value} of ${steps.length}${word ? `, ${word}` : ""}`} data-slot="rating" className={cn("flex items-center gap-1", className)} {...props}>{steps.map((n) => <React.Fragment key={n}>{square(n)}</React.Fragment>)}{word && <span className="ps-2 text-sm">{word}</span>}</div>
  return (
    <div data-slot="rating" className={cn("flex flex-wrap items-center gap-x-3 gap-y-1", className)} {...props}>
      <R.Root aria-label={label} disabled={disabled} value={value ? String(Math.round(value)) : ""} onValueChange={(v) => onValueChange(+v)} onPointerLeave={() => setOver(0)} className="flex data-[disabled]:opacity-50">
        {steps.map((n) => (
          <R.Item key={n} value={String(n)} aria-label={words?.[n - 1] ? `${n}, ${words[n - 1]}` : `${n} of ${steps.length}`} onPointerEnter={(e) => e.pointerType === "mouse" && !disabled && setOver(n)} className={cn("tp-press rounded-sm p-1 disabled:pointer-events-none", focusRing)}>{square(n)}</R.Item>
        ))}
      </R.Root>
      {words && <span aria-hidden className="min-w-24 text-sm text-muted-foreground">{word ?? "Not rated yet"}</span>}
    </div>
  )
}
