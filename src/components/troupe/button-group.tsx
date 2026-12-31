import * as React from "react"
import { cn } from "@/lib/utils"

/** Buttons that belong together, joined into one. Put a Menu's button at the end for "or do it another way". */
export function ButtonGroup({ label, orientation = "horizontal", className, ...props }: React.ComponentProps<"div"> & { /** Names the group. */ label: string; orientation?: "horizontal" | "vertical" }) {
  return (
    <div
      role="group" aria-label={label} data-slot="button-group"
      className={cn(
        "inline-flex max-w-full *:rounded-none *:focus-visible:z-1 *:hover:z-1",
        orientation === "horizontal" ? "*:first:rounded-s-md *:last:rounded-e-md *:not-first:-ms-px *:not-first:border-s *:not-first:border-s-background/40" : "flex-col *:first:rounded-t-md *:last:rounded-b-md *:not-first:-mt-px",
        className
      )}
      {...props}
    />
  )
}
