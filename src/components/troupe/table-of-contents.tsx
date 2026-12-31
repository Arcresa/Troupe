"use client"

import * as React from "react"
import { isStill } from "@/hooks/troupe/use-steps"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface TableOfContentsProps extends Omit<React.ComponentProps<"nav">, "children"> {
  /** Names the list. */
  label?: string
  /** The id of each heading on the page, its words, and how deep it lies. */
  items: { id: string; label: string; depth?: 1 | 2 | 3 }[]
  /** The element that scrolls. The page itself when left out. */
  scroller?: React.RefObject<HTMLElement | null>
  /** How far under the top a heading counts as reached, in pixels. */
  offset?: number
}

/** What is on a long page, with a mark that follows the reader. */
export function TableOfContents({ label = "On this page", items, scroller, offset = 96, className, ...props }: TableOfContentsProps) {
  const [on, setOn] = React.useState(items[0]?.id)
  const aimed = React.useRef<string | null>(null)
  const ids = items.map((i) => i.id).join(" ")
  React.useEffect(() => {
    const box = scroller?.current
    const look = () => {
      const top = box ? box.getBoundingClientRect().top : 0
      const [end, seen, all] = box ? [box.scrollTop, box.clientHeight, box.scrollHeight] : [scrollY, innerHeight, document.documentElement.scrollHeight]
      const list = ids.split(" ").map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
      // At the very end the last headings may never reach the top. The one that was asked for wins there.
      const now = all > seen + 4 && end + seen >= all - 2 ? (list.find((el) => el.id === aimed.current) ?? list.at(-1)) : (list.filter((el) => el.getBoundingClientRect().top - top <= offset).at(-1) ?? list[0])
      if (now) setOn(now.id)
    }
    look()
    const on = box ?? window
    const free = () => void (aimed.current = null)
    on.addEventListener("scroll", look, { passive: true })
    on.addEventListener("wheel", free, { passive: true })
    on.addEventListener("touchmove", free, { passive: true })
    return () => (on.removeEventListener("scroll", look), on.removeEventListener("wheel", free), on.removeEventListener("touchmove", free))
  }, [ids, scroller, offset])
  const at = Math.max(0, items.findIndex((i) => i.id === on))
  const go = (e: React.MouseEvent, id: string) => {
    const el = document.getElementById(id)
    if (!el || e.metaKey || e.ctrlKey) return
    e.preventDefault()
    aimed.current = id
    setOn(id)
    el.scrollIntoView({ behavior: isStill() ? "auto" : "smooth", block: "start" })
    // The next Tab goes on from there, and screen readers read from there.
    if (!el.hasAttribute("tabindex")) el.tabIndex = -1
    el.focus({ preventScroll: true })
  }
  return (
    <nav aria-label={label} data-slot="table-of-contents" className={cn("text-sm", className)} {...props}>
      <p aria-hidden className="pb-2 font-medium">{label}</p>
      <ol className="relative border-s border-border">
        <span aria-hidden className="absolute -start-px top-0 h-8 w-0.5 bg-foreground transition-transform duration-200 ease-(--tp-out) motion-reduce:transition-none" style={{ transform: `translateY(${at * 2}rem)` }} />
        {items.map((i) => <li key={i.id}><a href={`#${i.id}`} aria-current={i.id === on ? "location" : undefined} onClick={(e) => go(e, i.id)} className={cn("flex h-8 items-center rounded-sm pe-2 transition-colors hover:text-foreground", focusRing, i.id === on ? "text-foreground" : "text-quiet")} style={{ paddingInlineStart: `${(i.depth ?? 1) * 0.875}rem` }}><span className="truncate">{i.label}</span></a></li>)}
      </ol>
    </nav>
  )
}
