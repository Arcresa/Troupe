"use client"

import * as React from "react"
import { MoreHorizontal, Pin, Plus, Search } from "lucide-react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { Button, focusRing } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { InputGroup, InputGroupInput, InputGroupText } from "@/components/troupe/input-group"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/troupe/menu"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { cn } from "@/lib/utils"

export interface ConversationItem {
  id: string
  title: string
  /** When something was last said, in words: "9:12". */
  when: string
  /** The heading it stands under: "Today". */
  group?: string
  agent?: Agent
  state?: AgentState
  /** Messages nobody has read. */
  unread?: number
  pinned?: boolean
}
export interface ConversationListProps extends Omit<React.ComponentProps<"nav">, "onSelect"> {
  /** Names the list. */
  label: string
  /** Newest first. Pinned ones are taken to the top. */
  conversations: ConversationItem[]
  /** The id of the open one. */
  value?: string
  onValueChange?: (id: string) => void
  /** Shows a button for a new one. */
  onNew?: () => void
  /** What can be done with one of them, behind its three dots. */
  actions?: { label: string; destructive?: boolean; onSelect: (id: string) => void }[]
  /** Shows a box to look through the titles. */
  searchable?: boolean
}

/** Every conversation, under the day it was last touched. */
export function ConversationList({ label, conversations, value, onValueChange, onNew, actions = [], searchable = true, className, ...props }: ConversationListProps) {
  const [find, setFind] = React.useState("")
  const hits = conversations.filter((c) => `${c.title} ${c.agent?.name ?? ""}`.toLowerCase().includes(find.trim().toLowerCase()))
  const groupOf = (c: ConversationItem) => (c.pinned ? "Pinned" : (c.group ?? ""))
  const groups = [...new Set([...hits.filter((c) => c.pinned), ...hits].map(groupOf))]
  return (
    <nav aria-label={label} data-slot="conversation-list" className={cn("grid min-h-0 grid-rows-[auto_minmax(0,1fr)] text-sm", className)} {...props}>
      <div className="flex items-center gap-1.5 p-2.5">
        {searchable ? <InputGroup className="min-w-0 flex-1"><InputGroupText><Search aria-hidden className="size-4" /></InputGroupText><InputGroupInput type="search" aria-label={`Search ${label.toLowerCase()}`} placeholder="Search" value={find} onChange={(e) => setFind(e.target.value)} /></InputGroup> : <span className="flex-1 px-2 font-medium">{label}</span>}
        {onNew && <IconButton label="New conversation" variant="outline" size="icon" onClick={onNew}><Plus aria-hidden /></IconButton>}
      </div>
      <ScrollArea label={label} className="min-h-0">
        <div className="grid gap-4 px-2.5 pb-3">
          {groups.map((g) => (
            <section key={g} aria-label={g || label}>
              {g && <h3 className="flex items-center gap-1.5 px-2 pb-1 text-[13px] text-quiet">{g === "Pinned" && <Pin aria-hidden className="size-3" />}{g}</h3>}
              <ul role="list" className="grid gap-px">
                {hits.filter((c) => groupOf(c) === g).map((c) => (
                  <li key={c.id} className="group/row relative">
                    <Button variant="bare" aria-current={c.id === value || undefined} onClick={() => onValueChange?.(c.id)} className={cn("flex min-h-12 w-full items-center gap-2.5 rounded-md px-2 text-start transition-colors hover:bg-muted", c.id === value && "bg-muted", focusRing)}>
                      {c.agent && <AgentAvatar agent={c.agent} state={c.state} size={32} decorative className="shrink-0" />}
                      <span className="grid min-w-0 flex-1"><span className={cn("line-clamp-2", (c.unread || c.id === value) && "font-medium")}>{c.title}</span><span className="truncate text-[13px] text-quiet">{c.agent ? `${c.agent.name}, ${c.when}` : c.when}</span></span>
                      {!!c.unread && <span className={cn("grid min-w-5 place-items-center bg-foreground px-1 text-[12px] leading-5 font-medium text-background tabular-nums", actions.length > 0 && "group-focus-within/row:opacity-0 group-hover/row:opacity-0")}>{c.unread}<span className="sr-only"> not read</span></span>}
                    </Button>
                    {actions.length > 0 && (
                      <Menu>
                        <MenuTrigger asChild><IconButton label={`More about ${c.title}`} className="absolute end-1.5 top-1/2 -translate-y-1/2 opacity-0 group-focus-within/row:opacity-100 group-hover/row:opacity-100 data-[state=open]:opacity-100 pointer-coarse:opacity-100"><MoreHorizontal aria-hidden /></IconButton></MenuTrigger>
                        <MenuContent align="end">{actions.map((a) => <MenuItem key={a.label} destructive={a.destructive} onSelect={() => a.onSelect(c.id)}>{a.label}</MenuItem>)}</MenuContent>
                      </Menu>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {!hits.length && <p role="status" className="px-2 py-4 text-quiet">{find ? "No conversation has these words." : "Nothing said yet."}</p>}
        </div>
      </ScrollArea>
    </nav>
  )
}
