"use client"

import * as React from "react"
import { DropdownMenu as M } from "radix-ui"
import { Kbd } from "@/components/troupe/kbd"
import { usePortal } from "@/components/troupe/portal-scope"
import { cn } from "@/lib/utils"

/** Shared by every kind of menu. */
export const menuBox = "tp-float z-50 min-w-48 overflow-y-auto rounded-lg bg-popover p-1.5 text-popover-foreground shadow-float"
export const menuItem = "flex min-h-9 cursor-default items-center gap-2.5 rounded-sm px-2.5 text-sm outline-none select-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent forced-colors:data-[highlighted]:outline-2 [&_svg]:size-4 [&_svg]:shrink-0"

export const Menu = M.Root
export const MenuTrigger = M.Trigger
export const MenuGroup = M.Group

export function MenuContent({ className, sideOffset = 6, ...props }: React.ComponentProps<typeof M.Content>) {
  return (
    <M.Portal container={usePortal()}>
      <M.Content data-slot="menu" sideOffset={sideOffset} collisionBoundary={usePortal()} collisionPadding={8} className={cn(menuBox, "max-h-(--radix-dropdown-menu-content-available-height) [--tp-origin:var(--radix-dropdown-menu-content-transform-origin)]", className)} {...props} />
    </M.Portal>
  )
}
export function MenuItem({ className, destructive, ...props }: React.ComponentProps<typeof M.Item> & { destructive?: boolean }) {
  return <M.Item className={cn(menuItem, destructive && "text-alarm", className)} {...props} />
}
export function MenuLabel({ className, ...props }: React.ComponentProps<typeof M.Label>) {
  return <M.Label className={cn("px-2.5 py-1.5 text-[13px] text-quiet", className)} {...props} />
}
export function MenuSeparator({ className, ...props }: React.ComponentProps<typeof M.Separator>) {
  return <M.Separator className={cn("mx-2.5 my-1.5 h-px bg-border", className)} {...props} />
}
export function MenuShortcut({ className, ...props }: React.ComponentProps<"kbd">) {
  return <Kbd plain className={cn("ms-auto ps-4 font-sans text-[13px] text-quiet", className)} {...props} />
}
