import * as React from "react"
import { cn } from "@/lib/utils"

/** Words for something that is going on: a lighter block steps through them. Say what is happening, not only "Loading". */
export function Shimmer({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="shimmer" className={cn("tp-shimmer font-medium", className)} {...props} />
}
