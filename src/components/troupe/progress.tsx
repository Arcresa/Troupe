import * as React from "react"
import { Progress as P } from "radix-ui"
import { cn } from "@/lib/utils"

export function Progress({ className, value, max = 100, label, ...props }: Omit<React.ComponentProps<typeof P.Root>, "aria-label"> & { label: string }) {
  const known = value !== null && value !== undefined
  return (
    <P.Root data-slot="progress" aria-label={label} value={value} max={max} className={cn("relative h-1.5 w-full overflow-hidden before:absolute before:inset-0 before:bg-input before:[mask:var(--tp-dots-1)] forced-colors:border", className)} {...props}>
      <P.Indicator className={cn("relative block h-full bg-agent-ink forced-colors:bg-[Highlight]", known ? "w-full origin-left transition-transform duration-500 ease-[steps(8)] motion-reduce:transition-none rtl:origin-right" : "tp-breathe w-1/3")} style={known ? { transform: `scaleX(${Math.min(1, (value as number) / max)})` } : undefined} />
    </P.Root>
  )
}
