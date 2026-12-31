import * as React from "react"
import { Separator as Sep } from "radix-ui"
import { cn } from "@/lib/utils"

export function Separator({ className, orientation = "horizontal", decorative = true, ...props }: React.ComponentProps<typeof Sep.Root>) {
  return <Sep.Root data-slot="separator" orientation={orientation} decorative={decorative} className={cn("shrink-0 bg-border", orientation === "vertical" ? "w-px self-stretch" : "h-px w-full", className)} {...props} />
}
