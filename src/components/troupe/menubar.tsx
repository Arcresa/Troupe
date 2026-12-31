"use client"

import * as React from "react"
import { Menubar as M } from "radix-ui"
import { focusRing } from "@/components/troupe/button"
import { Kbd } from "@/components/troupe/kbd"
import { menuBox, menuItem } from "@/components/troupe/menu"
import { usePortal } from "@/components/troupe/portal-scope"
import { cn } from "@/lib/utils"

/** The menus of a whole program, as in a drawing application. Arrow keys go along the bar and down into each menu. */
export function Menubar({ className, ...props }: React.ComponentProps<typeof M.Root>) {
  return <M.Root data-slot="menubar" className={cn("flex w-fit max-w-full flex-wrap items-center gap-0.5 rounded-lg border border-border bg-background p-1", className)} {...props} />
}
export interface MenubarMenuProps extends Omit<React.ComponentProps<typeof M.Content>, "title"> {
  /** The word on the bar. */
  title: string
}
export function MenubarMenu({ title, className, ...props }: MenubarMenuProps) {
  const container = usePortal()
  return (
    <M.Menu value={title}>
      <M.Trigger className={cn("h-8 rounded-md px-3 text-sm font-medium select-none data-[highlighted]:bg-accent data-[state=open]:bg-primary data-[state=open]:text-primary-foreground", focusRing)}>{title}</M.Trigger>
      <M.Portal container={container}><M.Content data-slot="menubar-menu" align="start" sideOffset={8} alignOffset={-5} collisionBoundary={container} collisionPadding={8} className={cn(menuBox, "[--tp-origin:var(--radix-menubar-content-transform-origin)]", className)} {...props} /></M.Portal>
    </M.Menu>
  )
}
export function MenubarItem({ className, destructive, shortcut, children, ...props }: React.ComponentProps<typeof M.Item> & { /** Colours it as a warning. */ destructive?: boolean; /** Shown at the end. Handling the keys is up to you. */ shortcut?: string }) {
  return <M.Item className={cn(menuItem, destructive && "text-alarm", className)} {...props}>{children}{shortcut && <Kbd plain className="ms-auto ps-6 font-sans text-[13px] text-quiet">{shortcut}</Kbd>}</M.Item>
}
export function MenubarSeparator({ className, ...props }: React.ComponentProps<typeof M.Separator>) {
  return <M.Separator className={cn("mx-2.5 my-1.5 h-px bg-border", className)} {...props} />
}
