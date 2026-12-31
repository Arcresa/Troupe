import * as React from "react"
import { cn } from "@/lib/utils"

/** Scrolls on both axes, stays reachable by keyboard, and says what it holds. Up and down, the wheel goes on to the page at its end. */
export function ScrollRegion({ className, label, ...props }: React.ComponentProps<"div"> & { label: string }) {
  return <div role="region" aria-label={label} tabIndex={0} data-slot="scroll-region" className={cn("relative overflow-auto overscroll-x-contain rounded-[inherit] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring", className)} {...props} />
}
