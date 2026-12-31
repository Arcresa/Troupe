"use client"

import * as React from "react"
import { Popover as P } from "radix-ui"
import { usePortal } from "@/components/troupe/portal-scope"
import { cn } from "@/lib/utils"

export const Popover = P.Root
export const PopoverTrigger = P.Trigger
export const PopoverClose = P.Close
/** Small, optional things beside the button that opened them. */
export function PopoverContent({ className, sideOffset = 8, ...props }: React.ComponentProps<typeof P.Content>) {
  return (
    <P.Portal container={usePortal()}>
      <P.Content data-slot="popover" sideOffset={sideOffset} collisionBoundary={usePortal()} collisionPadding={12} className={cn("tp-float z-50 w-80 max-w-[calc(100vw-1.5rem)] rounded-lg bg-popover p-4 text-popover-foreground shadow-float outline-none [--tp-origin:var(--radix-popover-content-transform-origin)]", className)} {...props} />
    </P.Portal>
  )
}
