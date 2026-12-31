"use client"

import * as React from "react"
import { Minus, Plus } from "lucide-react"
import { Button, focusRing } from "@/components/troupe/button"
import { InputGroupInput } from "@/components/troupe/input-group"
import { cn } from "@/lib/utils"

export interface NumberFieldProps extends Omit<React.ComponentProps<"input">, "value" | "onChange" | "type" | "min" | "max" | "step"> {
  value: number | null
  onValueChange: (value: number | null) => void
  min?: number
  max?: number
  step?: number
  /** Written after the number: "m", "m²", "%". */
  unit?: string
  /** Numbers after the decimal point. Follows the step when left out. */
  digits?: number
  /** Needed when no visible label is tied to it. */
  label?: string
}
const EASTERN = /[٠-٩۰-۹]/g
/** Reads what people really type: "1,200.5", "1200,5", "3 200", "٣٫٥" and "14.6 m". Null when it is no number. */
export function readNumber(text: string): number | null {
  let t = text.trim().replace("−", "-").replace(EASTERN, (d) => String(d.charCodeAt(0) & 15)).replace(/[٫]/g, ".").replace(/[٬\s\u00a0\u202f']/g, "").replace(/[^\d.,+-].*$/, "")
  const [dot, comma] = [t.lastIndexOf("."), t.lastIndexOf(",")]
  // The last mark is the decimal one, except in "1,200", where three digits follow a single comma.
  if (comma > dot && !(dot < 0 && /^[-+]?\d{1,3}(,\d{3})+$/.test(t))) t = t.replace(/\./g, "").replace(",", ".")
  t = t.replace(/,/g, "")
  return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : null
}

/** A number with its unit. Type it, step it with the arrow keys, or press the buttons. */
export function NumberField({ value, onValueChange, min = -Infinity, max = Infinity, step = 1, unit, digits = (String(step).split(".")[1] ?? "").length, label, disabled, className, onBlur, ...props }: NumberFieldProps) {
  const [draft, setDraft] = React.useState<string | null>(null)
  const show = (n: number | null) => (n === null ? "" : n.toLocaleString("en", { minimumFractionDigits: digits, maximumFractionDigits: Math.max(digits, 4) }))
  const fit = (n: number) => Math.min(max, Math.max(min, Number(n.toFixed(6))))
  const by = (n: number) => (setDraft(null), onValueChange(fit((value ?? (Number.isFinite(min) ? min : 0)) + n)))
  const commit = () => {
    if (draft === null) return
    const n = readNumber(draft)
    // Something that is not a number goes back to what it was, rather than turning into zero.
    if (draft.trim() === "") onValueChange(null)
    else if (n !== null) onValueChange(fit(n))
    setDraft(null)
  }
  const side = "tp-press grid w-9 shrink-0 place-items-center text-quiet hover:bg-accent hover:text-foreground disabled:opacity-40 [&_svg]:size-3.5"
  return (
    <span data-slot="number-field" className={cn("inline-flex h-10 min-w-0 items-stretch overflow-hidden rounded-lg border border-input/80 bg-background has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-ring has-[input[aria-invalid]]:border-2 has-[input[aria-invalid]]:border-destructive", disabled && "opacity-50", className)}>
      <Button variant="bare" tabIndex={-1} aria-hidden disabled={disabled || (value !== null && value <= min)} onClick={() => by(-step)} className={cn(side, focusRing)}><Minus /></Button>
      <InputGroupInput
        {...props} role="spinbutton" inputMode="decimal" autoComplete="off" disabled={disabled} aria-label={label}
        aria-valuenow={value ?? undefined} aria-valuemin={Number.isFinite(min) ? min : undefined} aria-valuemax={Number.isFinite(max) ? max : undefined} aria-valuetext={value === null ? "Empty" : `${show(value)}${unit ? ` ${unit}` : ""}`}
        value={draft ?? show(value)} onFocus={(e) => e.target.select()} onChange={(e) => setDraft(e.target.value)} onBlur={(e) => (commit(), onBlur?.(e))}
        onKeyDown={(e) => {
          const n = { ArrowUp: step, ArrowDown: -step, PageUp: step * 10, PageDown: -step * 10 }[e.key]
          if (n) (e.preventDefault(), by(n))
          if (e.key === "Home" && Number.isFinite(min) && e.ctrlKey) (e.preventDefault(), setDraft(null), onValueChange(min))
          if (e.key === "Enter") commit()
          if (e.key === "Escape" && draft !== null) (e.stopPropagation(), setDraft(null))
        }}
        className="w-full min-w-0 bg-transparent text-center text-base tabular-nums outline-none sm:text-sm h-auto min-h-0"
      />
      {unit && <span aria-hidden className="flex items-center pe-1 text-sm text-quiet">{unit}</span>}
      <Button variant="bare" tabIndex={-1} aria-hidden disabled={disabled || (value !== null && value >= max)} onClick={() => by(step)} className={cn(side, focusRing)}><Plus /></Button>
    </span>
  )
}
