"use client"

import * as React from "react"
import { RadioGroup as R } from "radix-ui"
import { cn } from "@/lib/utils"

export interface EffortLevel {
  value: string
  /** "Quick look", "Thorough". */
  label: string
  /** What is different: "Reads the summary only". */
  description?: string
  /** About how long: "10 seconds". */
  time: string
  /** About how much: "$0.02". */
  cost?: string
  /** How much work it is next to the others. It is drawn as that many dots. */
  weight: number
}
export interface EffortPickerProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  /** What the effort is for. Names the choice. */
  label: string
  /** From the least effort to the most. */
  options: EffortLevel[]
  value: string
  onValueChange: (value: string) => void
}
/** How much trouble an agent should take. Time and cost are known before it begins, not after. */
export function EffortPicker({ label, options, value, onValueChange, className, ...props }: EffortPickerProps) {
  const id = React.useId()
  const high = 6
  return (
    <div data-slot="effort-picker" className={cn("@container min-w-0 text-sm", className)} {...props}>
      <R.Root aria-label={label} value={value} onValueChange={onValueChange} className="grid gap-px border border-border bg-border @md:grid-cols-[repeat(auto-fit,minmax(0,1fr))] @md:auto-cols-fr @md:grid-flow-col">
        {options.map((o) => (
          <R.Item key={o.value} value={o.value} aria-labelledby={`${id}${o.value}`} aria-describedby={`${id}${o.value}-d`} className="group/effort flex min-h-20 items-center gap-4 bg-background p-4 text-start transition-colors duration-150 outline-none hover:bg-muted focus-visible:relative focus-visible:z-1 focus-visible:outline-2 focus-visible:outline-ring data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground @md:flex-col @md:items-stretch @md:justify-between">
            <svg aria-hidden viewBox={`0 0 ${high * 8} ${high * 8}`} className="size-12 shrink-0 @md:self-start">
              {Array.from({ length: high * high }, (_, k) => {
                // Filled from below, like sand.
                const [x, y] = [k % high, high - 1 - Math.floor(k / high)]
                const on = k < o.weight
                return <rect key={k} x={x * 8 + (on ? 0.5 : 2.5)} y={y * 8 + (on ? 0.5 : 2.5)} width={on ? 7 : 3} height={on ? 7 : 3} className={cn("fill-current transition-opacity", !on && "opacity-30")} />
              })}
            </svg>
            <span className="grid min-w-0 flex-1 gap-1">
              <span id={`${id}${o.value}`} className="font-heading text-base font-semibold">{o.label}</span>
              <span id={`${id}${o.value}-d`} className="grid gap-1 text-[13px] text-quiet group-data-[state=checked]/effort:text-primary-foreground/80">{o.description && <span>{o.description}</span>}<span className="tabular-nums">About {o.time}{o.cost && `, ${o.cost}`}</span></span>
            </span>
          </R.Item>
        ))}
      </R.Root>
    </div>
  )
}
