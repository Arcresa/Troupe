"use client"

import * as React from "react"
import { RadioGroup as R } from "radix-ui"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

const bead = "tp-land block size-2.5 rounded-full bg-primary forced-colors:bg-[Highlight]"

/** A radio whose whole row is the target, with room for a description. */
export function RadioCard({ className, label, description, children, ...props }: React.ComponentProps<typeof R.Item> & { label: string; description?: React.ReactNode }) {
  const id = React.useId()
  return (
    <R.Item
      data-slot="radio-card"
      aria-labelledby={`${id}-l`}
      aria-describedby={description ? `${id}-d` : undefined}
      className={cn("group flex w-full items-start gap-3 rounded-lg border border-border p-3.5 text-start text-sm transition-colors duration-150 hover:border-input/70 data-[state=checked]:border-foreground data-[state=checked]:bg-muted disabled:opacity-50", focusRing, className)}
      {...props}
    >
      <span aria-hidden className="mt-0.5 grid size-4.5 shrink-0 place-items-center rounded-full border border-input bg-background transition-colors group-data-[state=checked]:border-primary">
        <R.Indicator className={bead} />
      </span>
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span id={`${id}-l`} className="font-medium">{label}</span>
        {description && <span id={`${id}-d`} className="text-quiet">{description}</span>}
        {children}
      </span>
    </R.Item>
  )
}
