"use client"

import * as React from "react"
import { useLeaving } from "@/hooks/troupe/use-leaving"
import { ArrowUpToLine, Pencil, X } from "lucide-react"
import { announce } from "@/hooks/troupe/use-announce"
import { useFlip } from "@/hooks/troupe/use-flip"
import { Button } from "@/components/troupe/button"
import { Textarea } from "@/components/troupe/textarea"
import { IconButton } from "@/components/troupe/icon-button"
import { cn } from "@/lib/utils"

export interface QueueProps extends Omit<React.ComponentProps<"section">, "onChange"> {
  /** What waits, in the order it will be done. */
  items: { id: string; text: string }[]
  onItemsChange: (items: { id: string; text: string }[]) => void
  /** Interrupts the agent with this one. */
  onSendNow?: (id: string) => void
  title?: string
}
/** Messages written while the agent was busy. They can still be changed, moved up or taken back. */
export function Queue({ items, onItemsChange, onSendNow, title = "Up next", className, ...props }: QueueProps) {
  const id = React.useId()
  const rows = useLeaving(items, (i) => i.id)
  const list = useFlip<HTMLOListElement>(rows.map((r) => r.item.id).join())
  const head = React.useRef<HTMLHeadingElement>(null)
  const [editing, setEditing] = React.useState<{ id: string; text: string } | null>(null)
  if (!rows.length) return null
  const save = () => {
    if (!editing) return
    const text = editing.text.trim()
    onItemsChange(text ? items.map((i) => (i.id === editing.id ? { ...i, text } : i)) : items.filter((i) => i.id !== editing.id))
    setEditing(null)
    announce(text ? "Changed" : "Removed")
    head.current?.focus()
  }
  return (
    <section aria-labelledby={id} data-slot="queue" className={cn("wrap-anywhere grid min-w-0 gap-1 rounded-xl bg-muted p-1", className)} {...props}>
      <h4 ref={head} tabIndex={-1} id={id} className="px-3 pt-2 pb-1 text-[13px] text-quiet outline-none">{title} <span className="tabular-nums">({items.length})</span></h4>
      <ol ref={list} role="list" className="grid gap-px">
        {rows.map(({ item: m, leaving }, i) => (
          <li key={m.id} data-flip={m.id} inert={leaving} className={cn("flex items-start gap-1 rounded-lg bg-card py-1.5 ps-3 pe-1.5 text-sm", leaving && "tp-leave")}>
            {editing?.id === m.id ? (
              <form onSubmit={(e) => (e.preventDefault(), save())} className="grid flex-1 gap-2 py-1">
                <Textarea autoFocus rows={2} aria-label="Change this message" value={editing.text} onChange={(e) => setEditing({ ...editing, text: e.target.value })} onKeyDown={(e) => (e.key === "Escape" ? (e.stopPropagation(), setEditing(null), head.current?.focus()) : e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && (e.preventDefault(), save()))} />
                <span className="flex gap-1.5"><Button size="sm" type="submit">Save</Button><Button size="sm" variant="ghost" onClick={() => (setEditing(null), head.current?.focus())}>Cancel</Button></span>
              </form>
            ) : (
              <>
                <span className="min-w-0 flex-1 py-1 wrap-anywhere">{m.text}</span>
                {onSendNow && <Button size="sm" variant="ghost" onClick={() => (onSendNow(m.id), announce("Sent now"), head.current?.focus())} aria-label={`Send now: ${m.text}`}>Send now</Button>}
                {i > 0 && <IconButton label={`Do first: ${m.text}`} onClick={() => (onItemsChange([m, ...items.filter((x) => x.id !== m.id)]), announce(`${m.text} is now first`))}><ArrowUpToLine /></IconButton>}
                <IconButton label={`Change: ${m.text}`} onClick={() => setEditing({ ...m })}><Pencil /></IconButton>
                <IconButton label={`Remove: ${m.text}`} onClick={() => (onItemsChange(items.filter((x) => x.id !== m.id)), announce("Removed"), head.current?.focus())}><X /></IconButton>
              </>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
