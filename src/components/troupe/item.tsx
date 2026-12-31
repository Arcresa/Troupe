import * as React from "react"
import { Button, focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface ItemProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** At the start: an avatar, an icon, a small picture. */
  media?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** At the end: buttons, a badge, a time. */
  actions?: React.ReactNode
  /** Makes the title a link and the whole row its target. */
  href?: string
  onSelect?: () => void
  /** Marks the one that is chosen. */
  current?: boolean
  variant?: "plain" | "outline" | "muted"
}
/** One row of nearly any list: a picture, a name, a line about it, and what can be done with it. */
export function Item({ media, title, description, actions, href, onSelect, current, variant = "plain", className, children, ...props }: ItemProps) {
  const name = cn("min-w-0 text-start font-medium wrap-anywhere", (href || onSelect) && cn(focusRing, "after:absolute after:inset-0 focus-visible:outline-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"))
  return (
    <div data-slot="item" data-current={current || undefined} className={cn("relative flex min-w-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors duration-100 [&_svg]:shrink-0", (href || onSelect) && "hover:bg-accent", variant === "outline" && "border border-border", variant === "muted" && "bg-muted", current && "bg-secondary", className)} {...props}>
      {media && <span className="grid shrink-0 place-items-center [&>svg]:size-4.5">{media}</span>}
      <span className="grid min-w-0 flex-1 gap-0.5">
        {href ? <a href={href} aria-current={current || undefined} className={name}>{title}</a> : onSelect ? <Button variant="bare" aria-current={current || undefined} onClick={onSelect} className={name}>{title}</Button> : <span className={name}>{title}</span>}
        {description && <span className="text-[13px] wrap-anywhere text-quiet">{description}</span>}
        {children}
      </span>
      {actions && <span className="relative z-1 flex shrink-0 items-center gap-1.5">{actions}</span>}
    </div>
  )
}
/** Rows under each other, read as a list. */
export function ItemList({ label, className, children, ...props }: React.ComponentProps<"ul"> & { label: string }) {
  return <ul role="list" aria-label={label} data-slot="item-list" className={cn("grid min-w-0", className)} {...props}>{React.Children.map(children, (c) => c && <li className="min-w-0">{c}</li>)}</ul>
}
