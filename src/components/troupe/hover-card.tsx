"use client"

import * as React from "react"
import { HoverCard as H } from "radix-ui"
import { usePortal } from "@/components/troupe/portal-scope"
import { cn } from "@/lib/utils"

export const HoverCard = H.Root
export const HoverCardTrigger = H.Trigger

/** More about a name, on hover or focus. Never the only place for something important. */
export function HoverCardContent({ className, sideOffset = 6, ...props }: React.ComponentProps<typeof H.Content>) {
  return (
    <H.Portal container={usePortal()}>
      <H.Content data-slot="hover-card" sideOffset={sideOffset} collisionBoundary={usePortal()} collisionPadding={12} className={cn("tp-float z-50 w-72 max-w-[calc(100vw-1.5rem)] rounded-lg bg-popover p-4 text-sm text-popover-foreground shadow-float outline-none [--tp-origin:var(--radix-hover-card-content-transform-origin)]", className)} {...props} />
    </H.Portal>
  )
}
