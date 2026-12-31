"use client"

import * as React from "react"
import { Menu } from "lucide-react"
import { IconButton } from "@/components/troupe/icon-button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/troupe/sheet"
import { Sidebar, SidebarGroup, SidebarItem } from "@/components/troupe/sidebar"
import { cn } from "@/lib/utils"

export interface ShellPlace {
  id: string
  label: string
  icon?: React.ReactNode
  /** A count or a mark at the end of the row. */
  badge?: React.ReactNode
  /** Makes it a link. Without one it calls `onValueChange`. */
  href?: string
}
export interface AppShellProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  /** Names the navigation: "Studio". */
  label: string
  /** At the top of the side: a logo or a name. */
  brand: React.ReactNode
  /** Where people can go, group by group. */
  groups: { title?: string; places: ShellPlace[] }[]
  /** The place that is open. */
  value: string
  onValueChange?: (id: string) => void
  /** At the bottom of the side: the person, settings. */
  footer?: React.ReactNode
  /** Folded to icons when it starts. */
  defaultCollapsed?: boolean
}
/** The frame round an application: its places down the side, or behind one button where there is no room, and the page beside them. */
export function AppShell({ label, brand, groups, value, onValueChange, footer, defaultCollapsed = false, className, children, ...props }: AppShellProps) {
  const [narrow, setNarrow] = React.useState(defaultCollapsed)
  const [open, setOpen] = React.useState(false)
  const list = groups.map((g, i) => (
    <SidebarGroup key={g.title ?? i} title={g.title}>
      {g.places.map((p) => <SidebarItem key={p.id} label={p.label} icon={p.icon} badge={p.badge} href={p.href} current={p.id === value} onSelect={p.href ? undefined : () => (onValueChange?.(p.id), setOpen(false))} />)}
    </SidebarGroup>
  ))
  return (
    <div data-slot="app-shell" className={cn("@container h-full min-h-0 min-w-0 bg-background text-foreground", className)} {...props}>
      <div className="grid h-full min-h-0 grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] @3xl:grid-cols-[auto_minmax(0,1fr)] @3xl:grid-rows-[minmax(0,1fr)]">
        <div className="flex min-h-14 items-center gap-2 border-b border-border px-3 @3xl:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild><IconButton label="Open the menu"><Menu /></IconButton></SheetTrigger>
            <SheetContent side="start" title={label} hideTitle className="w-72 p-0"><Sidebar label={label} header={brand} footer={footer} className="w-full border-0 bg-transparent">{list}</Sidebar></SheetContent>
          </Sheet>
          <div className="min-w-0 flex-1">{brand}</div>
        </div>
        <Sidebar label={label} header={brand} footer={footer} collapsed={narrow} onCollapsedChange={setNarrow} className="@max-3xl:hidden">{list}</Sidebar>
        <div data-slot="app-shell-page" className="min-h-0 min-w-0 overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}
