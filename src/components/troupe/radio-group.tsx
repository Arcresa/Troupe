"use client"

import * as React from "react"
import { RadioGroup as R } from "radix-ui"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export function RadioGroup({ className, ...props }: React.ComponentProps<typeof R.Root>) {
  return <R.Root data-slot="radio-group" className={cn("relative -mx-1 grid gap-2 overflow-x-clip px-1", className)} {...props} />
}

const bead = "tp-land block size-2.5 rounded-full bg-primary forced-colors:bg-[Highlight]"

export function RadioItem({ className, ...props }: React.ComponentProps<typeof R.Item>) {
  return (
    <R.Item data-slot="radio" className={cn("tp-press grid size-5 shrink-0 place-items-center rounded-full border border-input bg-background data-[state=checked]:border-primary", focusRing, className)} {...props}>
      <R.Indicator className={bead} />
    </R.Item>
  )
}
