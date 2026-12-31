"use client"

import * as React from "react"
import { FileText, Folder, Globe, Image, Lock, MessageSquare, Table2, X } from "lucide-react"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { useFlip } from "@/hooks/troupe/use-flip"
import { IconButton } from "@/components/troupe/icon-button"
import { cn } from "@/lib/utils"

const ICON = { file: FileText, folder: Folder, page: Globe, picture: Image, sheet: Table2, talk: MessageSquare }
export interface ContextItem {
  id: string
  /** "Plan of the ground floor". */
  label: string
  kind?: keyof typeof ICON
  /** How much room it takes, in tokens. */
  size: number
  /** Why it is there: "You opened it", "Always". */
  why?: string
  /** Part of how the agent is set up. It can't be taken away here. */
  fixed?: boolean
}
export interface ContextTrayProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** "What Nadia can see". */
  title: string
  /** Everything it sees, from the oldest to the newest. */
  items: ContextItem[]
  /** How much fits, in tokens. */
  limit: number
  /** Takes something away. */
  onRemove?: (id: string) => void
  /** Stands at the end: a button that adds something. */
  children?: React.ReactNode
}
const short = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}k` : String(n))
/** Everything an agent can see at this moment, how much room each piece takes, and a way to take it away. */
export function ContextTray({ title, items, limit, onRemove, children, className, ...props }: ContextTrayProps) {
  useAnnounce()
  const id = React.useId()
  const list = useFlip<HTMLUListElement>(items.map((i) => i.id).join())
  const [on, setOn] = React.useState<string | null>(null)
  const used = items.reduce((s, i) => s + i.size, 0)
  const share = used / limit
  return (
    <section aria-labelledby={id} data-slot="context-tray" className={cn("wrap-anywhere grid min-w-0 gap-3 text-sm", className)} {...props}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4"><h3 id={id} className="font-medium">{title}</h3><p className={cn("text-[13px] tabular-nums", share > 0.85 ? "text-warning" : "text-quiet")}>{short(used)} of {short(limit)}{share > 1 ? ", too much" : share > 0.85 ? ", nearly full" : ""}</p></div>
      <div aria-hidden className="flex h-5 w-full overflow-hidden border border-border bg-background">
        {items.map((i, n) => <span key={i.id} className={cn("h-full border-e border-background transition-[width,opacity] duration-300 ease-(--tp-out) motion-reduce:transition-none", on && on !== i.id && "opacity-30")} style={{ width: `${(i.size / Math.max(limit, used)) * 100}%` }}><span className={cn("block h-full bg-foreground", ["", "[mask:var(--tp-dots-2)]", "[mask:var(--tp-dots-3)]", "[mask:var(--tp-dots-1)]"][n % 4])} /></span>)}
      </div>
      <ul ref={list} role="list" className="grid">
        {items.map((i) => {
          const Icon = ICON[i.kind ?? "file"]
          return (
            <li key={i.id} data-flip={i.id} onPointerEnter={() => setOn(i.id)} onPointerLeave={() => setOn(null)} onFocus={() => setOn(i.id)} onBlur={() => setOn(null)} className="flex min-h-10 items-center gap-3 border-b border-border py-1 last:border-0">
              <Icon aria-hidden className="size-4 shrink-0 text-quiet" />
              <span className="min-w-0 flex-1"><span className="font-medium">{i.label}</span>{i.why && <span className="text-quiet"> {i.why}</span>}</span>
              <span className="shrink-0 text-[13px] text-quiet tabular-nums">{short(i.size)}</span>
              {i.fixed ? <span className="grid size-8 place-items-center text-quiet"><Lock aria-hidden className="size-3.5" /><span className="sr-only">Always there</span></span> : onRemove ? <IconButton label={`Take away ${i.label}`} size="icon-sm" onClick={() => (announce(`${i.label} taken away`), onRemove(i.id))}><X /></IconButton> : null}
            </li>
          )
        })}
      </ul>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </section>
  )
}
