"use client"

import * as React from "react"
import { SmilePlus } from "lucide-react"
import { Button, focusRing } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/troupe/popover"
import { Ticker } from "@/components/troupe/ticker"
import { cn } from "@/lib/utils"

export interface Reaction {
  id: string
  /** What it means, in words: "Agree". */
  label: string
  /** A sign or an icon. */
  icon: React.ReactNode
  count: number
  /** Whether the reader gave it as well. */
  mine?: boolean
}
export interface ReactionBarProps extends Omit<React.ComponentProps<"div">, "children" | "onToggle"> {
  /** All that can be given. Those nobody gave wait behind the button at the end. */
  reactions: Reaction[]
  /** Called with the id of the one that was pressed. */
  onToggle: (id: string) => void
  size?: "sm" | "md"
}

/** Short answers without words, and how many gave them. */
export function ReactionBar({ reactions, onToggle, size = "md", className, ...props }: ReactionBarProps) {
  const given = reactions.filter((r) => r.count > 0)
  const rest = reactions.filter((r) => r.count <= 0)
  return (
    <div role="group" aria-label="Reactions" data-slot="reaction-bar" className={cn("flex flex-wrap items-center gap-1.5", className)} {...props}>
      {given.map((r) => (
        <Button
          key={r.id} variant="bare" aria-pressed={!!r.mine} aria-label={`${r.label}, ${r.count}`} title={r.label} onClick={() => onToggle(r.id)}
          className={cn("tp-press tp-land inline-flex items-center gap-1.5 rounded-md border font-medium tabular-nums transition-colors [&_svg]:size-4", size === "sm" ? "h-7 px-2 text-[13px]" : "h-9 px-2.5 text-sm", r.mine ? "border-foreground bg-foreground text-background" : "border-border hover:bg-muted", focusRing)}
        ><span aria-hidden className="grid place-items-center">{r.icon}</span><Ticker aria-hidden value={r.count} /></Button>
      ))}
      {rest.length > 0 && (
        <Popover>
          <PopoverTrigger asChild><IconButton label="Add a reaction" size={size === "sm" ? "icon-xs" : "icon-sm"}><SmilePlus aria-hidden /></IconButton></PopoverTrigger>
          <PopoverContent align="start" aria-label="Reactions" className="flex w-auto gap-0.5 p-1">{rest.map((r) => <PopoverClose key={r.id} asChild><IconButton label={r.label} onClick={() => onToggle(r.id)}>{r.icon}</IconButton></PopoverClose>)}</PopoverContent>
        </Popover>
      )}
    </div>
  )
}
