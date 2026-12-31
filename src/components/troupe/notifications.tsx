"use client"

import * as React from "react"
import { Bell } from "lucide-react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { Button, focusRing } from "@/components/troupe/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/troupe/popover"
import { Segmented } from "@/components/troupe/segmented"
import { cn } from "@/lib/utils"

export interface NotificationItem {
  id: string
  agent: Agent
  /** What happened, as a sentence without the agent's name: "wants to send 3 emails". */
  text: string
  /** Written out: "4 minutes ago". */
  time: string
  /** Rows with the same day stand together: "Today". */
  day: string
  state?: AgentState
  unread?: boolean
}
export interface NotificationsProps extends Omit<React.ComponentProps<"section">, "onSelect"> {
  items: NotificationItem[]
  onSelect: (id: string) => void
  onReadAll?: () => void
}
/** What happened while you were elsewhere. What needs an answer can be shown alone. */
export function Notifications({ items, onSelect, onReadAll, className, ...props }: NotificationsProps) {
  useAnnounce()
  const [show, setShow] = React.useState("all")
  const needs = items.filter((i) => i.state === "waiting" || i.state === "error")
  const list = show === "needs" ? needs : items
  const unread = items.filter((i) => i.unread).length
  return (
    <section aria-label="Notifications" data-slot="notifications" className={cn("wrap-anywhere grid min-w-0 content-start gap-3 text-sm", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented label="Which notifications" value={show} onValueChange={setShow} options={[{ value: "all", label: `All ${items.length}` }, { value: "needs", label: `Need you ${needs.length}` }]} />
        {onReadAll && unread > 0 && <Button size="sm" variant="ghost" onClick={() => (onReadAll(), announce("All read"))}>Mark all read</Button>}
      </div>
      {[...new Set(list.map((i) => i.day))].map((day) => (
        <div key={day} className="grid gap-1">
          <h4 className="px-2 text-[13px] text-quiet">{day}</h4>
          <ul role="list" className="grid">
            {list.filter((i) => i.day === day).map((i) => (
              <AgentScope key={i.id} agent={i.agent} asChild>
                <li>
                  <Button variant="bare" onClick={() => onSelect(i.id)} className={cn("grid w-full grid-cols-[2.25rem_minmax(0,1fr)_auto] items-start gap-x-3 rounded-md px-2 py-2.5 text-start transition-colors duration-100 hover:bg-accent", focusRing, "focus-visible:-outline-offset-2")}>
                    <AgentAvatar agent={i.agent} state={i.state} size={36} decorative />
                    <span className="grid min-w-0 gap-0.5"><span><span className="font-semibold">{i.agent.name}</span> {i.text}</span><span className="flex flex-wrap gap-x-3 text-[13px] text-quiet">{i.state && <AgentStateLabel state={i.state} />}<span>{i.time}</span></span></span>
                    {i.unread && <span className="mt-1.5 size-2 bg-ring"><span className="sr-only">New</span></span>}
                  </Button>
                </li>
              </AgentScope>
            ))}
          </ul>
        </div>
      ))}
      {!list.length && <p className="py-8 text-center text-quiet">{show === "needs" ? "Nothing needs you." : "Nothing new."}</p>}
    </section>
  )
}
/** The same list behind a bell, with the number of new ones on it. */
export function NotificationBell(props: NotificationsProps) {
  const [open, setOpen] = React.useState(false)
  const unread = props.items.filter((i) => i.unread).length
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild><Button variant="ghost" size="icon" aria-label={unread ? `Notifications, ${unread} new` : "Notifications"} className="relative"><Bell />{unread > 0 && <span key={unread} aria-hidden className="tp-land absolute end-1 top-1 grid h-4 min-w-4 place-items-center bg-ring px-1 text-[11px] leading-none font-semibold text-white tabular-nums dark:text-background">{unread}</span>}</Button></PopoverTrigger>
      <PopoverContent align="end" className="max-h-[min(34rem,80dvh)] w-96 overflow-y-auto p-3" aria-label="Notifications"><Notifications {...props} onSelect={(id) => (props.onSelect(id), setOpen(false))} /></PopoverContent>
    </Popover>
  )
}
