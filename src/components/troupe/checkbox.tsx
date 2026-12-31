"use client"

import * as React from "react"
import { Checkbox as C } from "radix-ui"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

/** The tick is drawn, not switched on, so the hand that pressed it can see it answer. */
export function Checkbox({ className, ...props }: React.ComponentProps<typeof C.Root>) {
  return (
    <C.Root
      data-slot="checkbox"
      className={cn("peer tp-press grid size-5 shrink-0 place-items-center rounded-sm border border-input bg-background data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground disabled:opacity-50", focusRing, className)}
      {...props}
    >
      <C.Indicator className="group/tick">
        <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path pathLength={1} d="M3 8.4l3.4 3.4L13 4.9" className="tp-draw group-data-[state=indeterminate]/tick:hidden" />
          <path pathLength={1} d="M3.5 8h9" className="tp-draw hidden group-data-[state=indeterminate]/tick:block" />
        </svg>
      </C.Indicator>
    </C.Root>
  )
}
