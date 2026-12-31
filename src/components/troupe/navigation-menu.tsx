"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"
import { Button, focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface NavLink {
  label: string
  href: string
  description?: string
  current?: boolean
}
export interface NavigationMenuProps extends Omit<React.ComponentProps<"nav">, "children"> {
  /** Names the navigation: "Main". */
  label: string
  /** A plain link, or a heading with links under it. */
  items: (NavLink | { label: string; links: NavLink[]; /** Something beside the links, such as a picture. */ aside?: React.ReactNode })[]
  /** The label of the panel that is open. */
  value?: string | null
  onValueChange?: (label: string | null) => void
}
const top = cn("flex h-9 items-center gap-1.5 rounded-md px-3.5 text-sm font-medium text-quiet transition-colors duration-150 hover:text-foreground aria-[current]:bg-secondary aria-[current]:text-foreground aria-expanded:text-foreground", focusRing)
/** The main ways through a site. Links with more under them open a panel on press; it is a list of links, not a menu of actions, so the Tab key simply goes on into it. */
export function NavigationMenu({ label, items, value, onValueChange, className, ...props }: NavigationMenuProps) {
  const [own, setOwn] = React.useState<string | null>(null)
  const open = value === undefined ? own : value
  const root = React.useRef<HTMLElement>(null)
  const id = React.useId()
  const set = React.useCallback((to: string | null) => (setOwn(to), onValueChange?.(to)), [onValueChange])
  React.useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && set(null)
    document.addEventListener("pointerdown", away)
    return () => document.removeEventListener("pointerdown", away)
  }, [open, set])
  return (
    <nav
      ref={root} aria-label={label} data-slot="navigation-menu" className={cn("relative z-10 w-fit max-w-full", className)}
      onBlur={(e) => open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node) && set(null)}
      onKeyDown={(e) => { if (e.key !== "Escape" || !open) return; e.stopPropagation(); root.current?.querySelector<HTMLElement>("[aria-expanded=true]")?.focus(); set(null) }}
      {...props}
    >
      <ul role="list" className="flex flex-wrap gap-0.5">
        {items.map((i, n) => (
          <li key={i.label} className="sm:relative">
            {"href" in i ? <a href={i.href} aria-current={i.current ? "page" : undefined} className={top}>{i.label}</a> : (
              <>
                <Button variant="bare" aria-expanded={open === i.label} aria-controls={open === i.label ? `${id}${n}` : undefined} onClick={() => set(open === i.label ? null : i.label)} className={top}>{i.label}<ChevronDown aria-hidden className={cn("size-3.5 transition-transform duration-200 motion-reduce:transition-none", open === i.label && "rotate-180")} /></Button>
                {open === i.label && (
                  <div id={`${id}${n}`} data-state="open" className="tp-float absolute start-0 top-full mt-2 grid w-[min(34rem,calc(100vw-2rem))] gap-3 rounded-lg bg-popover p-2 text-popover-foreground shadow-float has-[>*:nth-child(2)]:sm:grid-cols-[minmax(0,1fr)_auto]">
                    <ul role="list" aria-label={i.label} className="grid content-start sm:grid-cols-2">
                      {i.links.map((l) => <li key={l.href}><a href={l.href} onClick={() => set(null)} aria-current={l.current ? "page" : undefined} className={cn("grid gap-0.5 rounded-md p-3 text-sm hover:bg-accent aria-[current]:bg-secondary", focusRing, "focus-visible:-outline-offset-2")}><span className="font-medium">{l.label}</span>{l.description && <span className="text-[13px] text-quiet">{l.description}</span>}</a></li>)}
                    </ul>
                    {i.aside}
                  </div>
                )}
              </>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}
