import * as React from "react"
import { cn } from "@/lib/utils"

/** A key to press. */
export function Kbd({ plain, className, ...props }: React.ComponentProps<"kbd"> & { /** Without the box, for the end of a menu row or a tooltip. */ plain?: boolean }) {
  return <kbd data-slot="kbd" className={cn("font-sans text-[13px]", !plain && "inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-border bg-muted px-1.5 text-quiet", className)} {...props} />
}
