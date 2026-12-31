"use client"

import * as React from "react"
import { ToggleGroup as T } from "radix-ui"
import { useSlide } from "@/hooks/troupe/use-slide"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

/** One of a few, side by side. Single choice; it cannot be emptied by pressing again. */
export function Segmented({ className, options, value, onValueChange, label, ...props }: {
  label: string
  options: { value: string; label: string; icon?: React.ReactNode }[]
  value: string
  onValueChange: (value: string) => void
  className?: string
} & Omit<React.ComponentProps<"div">, "onChange" | "defaultValue" | "dir">) {
  const { list, style } = useSlide<HTMLDivElement>("[data-state=on]", value)
  return (
    <T.Root ref={list} type="single" aria-label={label} value={value} onValueChange={(v) => v && onValueChange(v)} data-slot="segmented" className={cn("relative inline-flex max-w-full flex-wrap gap-0.5 rounded-xl bg-secondary p-1", className)} {...props}>
      <span aria-hidden style={style} className="absolute top-0 left-0 rounded-md bg-background shadow-[0_0_0_1px_var(--border),0_1px_3px_rgb(0_0_0/.12)] motion-reduce:transition-none! forced-colors:border-2 forced-colors:border-[Highlight]" />
      {options.map((o) => (
        <T.Item key={o.value} value={o.value} className={cn("relative inline-flex h-8 items-center gap-1.5 rounded-md px-3.5 text-sm font-medium text-quiet transition-colors duration-150 hover:text-foreground data-[state=on]:text-foreground [&_svg]:size-4", focusRing)}>
          {o.icon}
          {o.label}
        </T.Item>
      ))}
    </T.Root>
  )
}
