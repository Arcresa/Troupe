"use client"

import * as React from "react"
import { ChevronRight, Ellipsis } from "lucide-react"
import { Button, focusRing } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/troupe/menu"
import { cn } from "@/lib/utils"

export interface Crumb {
  label: string
  /** Leave out for the page people are on. */
  href?: string
  onSelect?: () => void
}
export interface BreadcrumbProps extends Omit<React.ComponentProps<"nav">, "children"> {
  items: Crumb[]
  /** With more than this many, the middle ones go into a menu. */
  max?: number
  label?: string
}
/** Where this is, from the top down. The way back up is never more than two presses. */
export function Breadcrumb({ items, max = 4, label = "Where you are", className, ...props }: BreadcrumbProps) {
  const folded = items.length > max ? items.slice(1, items.length - (max - 2)) : []
  const shown = folded.length ? [items[0], null, ...items.slice(items.length - (max - 2))] : items
  const act = (c: Crumb) => (c.onSelect ? c.onSelect() : c.href && (window.location.href = c.href))
  return (
    <nav aria-label={label} data-slot="breadcrumb" className={cn("min-w-0 text-sm", className)} {...props}>
      <ol role="list" className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
        {shown.map((c, i) => (
          <li key={c?.label ?? "folded"} className="flex min-w-0 items-center gap-1.5">
            {i > 0 && <ChevronRight aria-hidden className="size-3.5 shrink-0 text-quiet rtl:rotate-180" />}
            {!c ? (
              <Menu>
                <MenuTrigger asChild><IconButton size="icon-xs" label={`Show ${folded.length} more`}><Ellipsis /></IconButton></MenuTrigger>
                <MenuContent align="start">{folded.map((f) => <MenuItem key={f.label} onSelect={() => act(f)}>{f.label}</MenuItem>)}</MenuContent>
              </Menu>
            ) : i === shown.length - 1 ? <span aria-current="page" className="truncate font-medium">{c.label}</span>
              : c.href && !c.onSelect ? <a href={c.href} className={cn("truncate rounded-sm text-quiet hover:text-foreground hover:underline", focusRing)}>{c.label}</a>
              : <Button variant="bare" onClick={() => act(c)} className={cn("truncate rounded-sm text-quiet hover:text-foreground hover:underline", focusRing)}>{c.label}</Button>}
          </li>
        ))}
      </ol>
    </nav>
  )
}
