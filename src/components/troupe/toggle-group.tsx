"use client"

import * as React from "react"
import { ToggleGroup as T } from "radix-ui"
import { buttonVariants } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface ToggleGroupProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "dir" | "onChange"> {
  /** Names the group: "Layers". */
  label: string
  value: string[]
  onValueChange: (value: string[]) => void
  options: { value: string; label: string; icon?: React.ReactNode; /** Shows the icon only. The label becomes its name. */ iconOnly?: boolean; disabled?: boolean }[]
}
/** Any number of a few things, each on or off. For exactly one of them, use Segmented. */
export function ToggleGroup({ label, value, onValueChange, options, className, ...props }: ToggleGroupProps) {
  return (
    <T.Root type="multiple" aria-label={label} value={value} onValueChange={onValueChange} data-slot="toggle-group" className={cn("inline-flex max-w-full flex-wrap gap-1", className)} {...props}>
      {options.map((o) => (
        <T.Item key={o.value} value={o.value} disabled={o.disabled} aria-label={o.iconOnly ? o.label : undefined} className={cn(buttonVariants({ variant: "outline", size: o.iconOnly ? "icon-sm" : "sm" }), "data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground forced-colors:data-[state=on]:outline-2")}>
          {o.icon}{!o.iconOnly && o.label}
        </T.Item>
      ))}
    </T.Root>
  )
}
