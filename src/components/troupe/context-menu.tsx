"use client"

import * as React from "react"
import { ContextMenu as M } from "radix-ui"
import { menuBox, menuItem } from "@/components/troupe/menu"
import { usePortal } from "@/components/troupe/portal-scope"
import { cn } from "@/lib/utils"

export const ContextMenu = M.Root
/** What can be pressed with the right button, held on a touch screen, or opened with Shift and F10. */
export const ContextMenuTrigger = M.Trigger

/** The same actions the page offers elsewhere, where the pointer already is. Never the only way to reach something. */
export function ContextMenuContent({ className, ...props }: React.ComponentProps<typeof M.Content>) {
  return <M.Portal container={usePortal()}><M.Content data-slot="context-menu" collisionBoundary={usePortal()} collisionPadding={8} className={cn(menuBox, "max-h-(--radix-context-menu-content-available-height) [--tp-origin:var(--radix-context-menu-content-transform-origin)]", className)} {...props} /></M.Portal>
}
export function ContextMenuItem({ className, destructive, ...props }: React.ComponentProps<typeof M.Item> & { /** Colours it as a warning. */ destructive?: boolean }) {
  return <M.Item className={cn(menuItem, destructive && "text-alarm", className)} {...props} />
}
export function ContextMenuLabel({ className, ...props }: React.ComponentProps<typeof M.Label>) {
  return <M.Label className={cn("px-2.5 py-1.5 text-[13px] text-quiet", className)} {...props} />
}
export function ContextMenuSeparator({ className, ...props }: React.ComponentProps<typeof M.Separator>) {
  return <M.Separator className={cn("mx-2.5 my-1.5 h-px bg-border", className)} {...props} />
}
