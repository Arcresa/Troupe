import * as React from "react"
import { cn } from "@/lib/utils"

/** Shape of content that is on its way. Put aria-busy on the region it stands in for. */
export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="skeleton" aria-hidden className={cn("h-4 tp-dots tp-loading text-input", className)} {...props} />
}
