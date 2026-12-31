import * as React from "react"
import { cn } from "@/lib/utils"

/** A line across a conversation or a list: a new day, or where the unread part starts. */
export function Marker({ kind = "time", className, children, ...props }: React.ComponentProps<"div"> & { kind?: "time" | "new" }) {
  return (
    <div role="separator" aria-label={typeof children === "string" ? children : undefined} data-slot="marker" className={cn("flex min-w-0 items-center gap-3 text-[13px] before:h-px before:flex-1 after:h-px after:flex-1", kind === "new" ? "font-medium text-agent-ink before:bg-current after:bg-current" : "text-quiet before:bg-border after:bg-border", className)} {...props}>
      <span className="min-w-0 truncate">{children}</span>
    </div>
  )
}
