"use client"

import * as React from "react"
import { Collapsible } from "radix-ui"
import { ChevronRight, PanelLeft } from "lucide-react"
import { Button, focusRing } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/troupe/tooltip"
import { cn } from "@/lib/utils"

const Narrow = React.createContext(false)

export interface SidebarProps extends Omit<React.ComponentProps<"nav">, "children"> {
  /** Names the navigation: "Project". */
  label: string
  /** At the top: a logo, a project's name, an agent. */
  header?: React.ReactNode
  /** Stays above the list while it scrolls: a search, a main action. */
  pinned?: React.ReactNode
  /** At the bottom: the person, settings. */
  footer?: React.ReactNode
  /** What stays at the bottom when it is narrow. */
  footerNarrow?: React.ReactNode
  /** Narrow, with icons only. Every icon keeps its name as a tooltip. */
  collapsed?: boolean
  /** Shows a button that folds it. */
  onCollapsedChange?: (collapsed: boolean) => void
  children: React.ReactNode
}
/** The parts of a product, down one side. On a small screen, put the same thing in a Sheet. */
export function Sidebar({ label, header, pinned, footer, footerNarrow, collapsed = false, onCollapsedChange, className, children, ...props }: SidebarProps) {
  return (
    <Narrow.Provider value={collapsed}>
      <nav aria-label={label} data-slot="sidebar" data-collapsed={collapsed || undefined} className={cn("flex h-full min-h-0 shrink-0 flex-col border-e border-border bg-muted transition-[width] duration-300 ease-(--tp-out) motion-reduce:transition-none", collapsed ? "w-14" : "w-60", className)} {...props}>
        <div className={cn("flex min-h-14 items-center gap-2 px-3", collapsed && "justify-center px-0")}>
          {!collapsed && header && <div className="min-w-0 flex-1">{header}</div>}
          {onCollapsedChange && <IconButton label={collapsed ? "Widen the sidebar" : "Narrow the sidebar"} side="right" aria-expanded={!collapsed} onClick={() => onCollapsedChange(!collapsed)} className="ms-auto last:me-0 only:mx-auto"><PanelLeft className="rtl:-scale-x-100" /></IconButton>}
        </div>
        {pinned && <div className="grid px-2 pb-3">{pinned}</div>}
        <ScrollArea label={`${label}, list`} className="flex-1 [--scroll-edge:var(--muted)]"><div className={cn("grid gap-5 px-2 pb-4", !collapsed && "pe-3.5")}>{children}</div></ScrollArea>
        {(collapsed ? footerNarrow : footer) && <div className={cn("border-t border-border p-3", collapsed && "grid justify-items-center gap-1 px-1")}>{collapsed ? footerNarrow : footer}</div>}
      </nav>
    </Narrow.Provider>
  )
}
export interface SidebarGroupProps extends React.ComponentProps<"div"> {
  title?: string
  /** Makes the title a button that folds the list. Say whether it is open. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** How many there are, shown beside a title that folds. */
  count?: number
}
export function SidebarGroup({ title, open, onOpenChange, count, className, children, ...props }: SidebarGroupProps) {
  const narrow = React.useContext(Narrow)
  const id = React.useId()
  const folds = open !== undefined && onOpenChange
  // Narrow, a folded list is only in the way: it has no icons to show.
  if (narrow && folds) return null
  const list = <ul role="list" aria-labelledby={title ? id : undefined} className="grid gap-0.5">{children}</ul>
  if (folds) return (
    <Collapsible.Root open={open} onOpenChange={onOpenChange} data-slot="sidebar-group" className={cn("min-w-0", className)} {...props}>
      <Collapsible.Trigger id={id} className={cn("group/fold flex min-h-9 w-full items-center gap-2 rounded-md px-2.5 text-start text-sm font-medium hover:bg-accent", focusRing, "focus-visible:-outline-offset-2")}>
        <ChevronRight aria-hidden className="size-3.5 shrink-0 text-quiet transition-transform duration-200 ease-(--tp-out) group-data-[state=open]/fold:rotate-90 motion-reduce:transition-none rtl:rotate-180 rtl:group-data-[state=open]/fold:rotate-90" />
        <span className="min-w-0 flex-1 truncate">{title}</span>
        {count !== undefined && <span className="text-[13px] font-normal text-quiet tabular-nums">{count}</span>}
      </Collapsible.Trigger>
      <Collapsible.Content className="tp-fold"><div><div className="ms-4 border-s border-border py-1 ps-1.5">{list}</div></div></Collapsible.Content>
    </Collapsible.Root>
  )
  return (
    <div data-slot="sidebar-group" className={cn("min-w-0", className)} {...props}>
      {title && <p id={id} className={cn("px-2.5 pb-1 text-[13px] text-quiet", narrow && "sr-only")}>{title}</p>}
      {list}
    </div>
  )
}
export interface SidebarItemProps {
  label: string
  icon?: React.ReactNode
  href?: string
  onSelect?: () => void
  /** The place people are now. */
  current?: boolean
  /** At the end: a count, a state mark. */
  badge?: React.ReactNode
}
export function SidebarItem({ label, icon, href, onSelect, current, badge }: SidebarItemProps) {
  const narrow = React.useContext(Narrow)
  const look = cn("relative flex min-h-9 w-full min-w-0 items-center gap-3 rounded-md px-2.5 text-start text-sm transition-colors duration-100 before:absolute before:inset-y-1.5 before:start-0 before:w-0.5 before:scale-y-0 before:bg-foreground before:transition-[scale] before:duration-200 before:ease-(--tp-out) hover:bg-accent aria-[current]:bg-secondary aria-[current]:font-medium aria-[current]:before:scale-y-100 motion-reduce:before:transition-none [&_svg]:size-4.5 [&_svg]:shrink-0", narrow && "justify-center px-0", focusRing, "focus-visible:-outline-offset-2")
  const inside = <>{icon ?? (narrow && <span aria-hidden className="font-medium">{[...label][0]}</span>)}<span className={cn("min-w-0 flex-1 truncate", narrow && "sr-only")}>{label}</span>{!narrow && badge}</>
  const row = href ? <a href={href} aria-current={current ? "page" : undefined} className={look}>{inside}</a> : <Button variant="bare" aria-current={current || undefined} onClick={onSelect} className={look}>{inside}</Button>
  return <li className="min-w-0">{narrow ? <Tooltip><TooltipTrigger asChild>{row}</TooltipTrigger><TooltipContent side="right">{label}</TooltipContent></Tooltip> : row}</li>
}
