"use client"

import * as React from "react"
import { InputGroupInput } from "@/components/troupe/input-group"
import { cn } from "@/lib/utils"

export interface CodeInputProps extends Omit<React.ComponentProps<"input">, "value" | "onChange" | "size"> {
  /** Names the box: "Code from your phone". */
  label: string
  length?: number
  value: string
  onValueChange: (value: string) => void
  /** Called once every place is filled. */
  onComplete?: (value: string) => void
  /** Lets letters in as well as digits. */
  letters?: boolean
  /** A gap after this many places, as codes are often read. */
  groupBy?: number
}
/** A short code, one place for each sign. It is one real box, so pasting, filling in from a message and screen readers all work. */
export function CodeInput({ label, length = 6, value, onValueChange, onComplete, letters, groupBy = 3, className, ...props }: CodeInputProps) {
  const [on, setOn] = React.useState(false)
  const bad = Boolean(props["aria-invalid"])
  const set = (raw: string) => {
    const next = raw.toUpperCase().replace(letters ? /[^A-Z0-9]/g : /\D/g, "").slice(0, length)
    onValueChange(next)
    if (next.length === length && next !== value) onComplete?.(next)
  }
  return (
    <div data-slot="code-input" dir="ltr" key={bad ? "bad" : "ok"} className={cn("relative w-fit max-w-full", bad && "tp-nudge", className)}>
      <div aria-hidden className="flex">
        {Array.from({ length }, (_, i) => (
          <span key={i} className={cn("relative grid h-12 w-10 place-items-center border border-input/80 bg-background font-mono text-lg not-first:-ms-px", groupBy && i > 0 && i % groupBy === 0 && "ms-3!", on && i === Math.min(value.length, length - 1) && "z-1 outline-2 outline-ring", bad && "border-destructive")}>
            {value[i] ? <span key={value[i]} className="tp-land">{value[i]}</span> : on && i === value.length && <span className="tp-blink h-5 w-px bg-foreground" />}
          </span>
        ))}
      </div>
      <InputGroupInput
        {...props} aria-label={label} value={value} onChange={(e) => set(e.target.value)} inputMode={letters ? "text" : "numeric"} autoComplete="one-time-code" autoCapitalize="characters" spellCheck={false} maxLength={length + 4}
        onFocus={(e) => { setOn(true); const end = e.target.value.length; e.target.setSelectionRange(end, end) }} onBlur={() => setOn(false)}
        className="absolute inset-0 size-full bg-transparent text-transparent caret-transparent outline-none selection:bg-transparent min-h-0"
      />
    </div>
  )
}
