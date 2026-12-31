"use client"

import * as React from "react"
import { Slider as S } from "radix-ui"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface SliderProps extends Omit<React.ComponentProps<typeof S.Root>, "aria-label"> {
  label: string
  /** Turns a raw number into words: 2 → "Asks before changes". */
  formatValue?: (value: number) => string
}

export function Slider({ label, formatValue, className, value, defaultValue, min = 0, onValueChange, ...props }: SliderProps) {
  const [now, setNow] = React.useState<number[] | null>(null)
  const values = value ?? defaultValue ?? [min]
  return (
    <S.Root data-slot="slider" value={value} defaultValue={defaultValue} min={min} onValueChange={(v) => (setNow(value ? null : v), onValueChange?.(v))} className={cn("relative flex h-6 w-full touch-none items-center select-none data-[disabled]:opacity-50", className)} {...props}>
      <S.Track className="relative h-px w-full grow bg-input forced-colors:bg-[GrayText]">
        <S.Range className="absolute -top-px h-[3px] bg-primary forced-colors:bg-[Highlight]" />
      </S.Track>
      {values.map((v, i) => (
        <S.Thumb key={i} aria-label={label} aria-valuetext={formatValue?.(v)} className={cn("block size-4 rounded-none border-2 border-primary bg-background transition-[scale] duration-200 ease-(--tp-out) hover:scale-110 active:scale-125 motion-reduce:transition-none", "group/thumb relative", focusRing)}>
          {/* The value stays beside the hand while it moves. */}
          {formatValue && <span aria-hidden className="pointer-events-none absolute bottom-full left-1/2 mb-2 origin-bottom -translate-x-1/2 scale-75 bg-primary px-2 py-0.5 text-[12px] whitespace-nowrap text-primary-foreground tabular-nums opacity-0 transition-[scale,opacity] duration-150 ease-(--tp-out) group-active/thumb:scale-100 group-active/thumb:opacity-100 motion-reduce:transition-none">{formatValue((now ?? values)[i] ?? v)}</span>}
        </S.Thumb>
      ))}
    </S.Root>
  )
}
