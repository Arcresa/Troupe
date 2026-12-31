"use client"

import * as React from "react"
import { X } from "lucide-react"
import { AGENT_STATE_INFO, type AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentChat, type AgentChatProps } from "@/components/troupe/agent-chat"
import { AgentIdentity } from "@/components/troupe/agent-identity"
import { AgentScope } from "@/components/troupe/agent-scope"
import { focusRing } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/troupe/popover"
import { cn } from "@/lib/utils"

export interface SupportWidgetProps extends AgentChatProps {
  state?: AgentState
  defaultOpen?: boolean
  /** A way to reach a person. Always offer one. */
  footer?: React.ReactNode
}

/** An agent in the corner of any page. The page stays usable while it is open. */
export function SupportWidget({ state = "idle", defaultOpen, footer, className, ...chat }: SupportWidgetProps) {
  const [open, setOpen] = React.useState(defaultOpen ?? false)
  // Open from the start, it leaves the focus where people are. Opened by a press, it takes it to the box.
  const pressed = React.useRef(false)
  const { agent } = chat
  return (
    <Popover open={open} onOpenChange={(next) => ((pressed.current = true), setOpen(next))}>
      <PopoverTrigger aria-label={`${open ? "Close" : "Open"} chat with ${agent.name}, who ${AGENT_STATE_INFO[state].spoken}`} className={cn("fixed end-5 bottom-5 z-40 rounded-sm tp-press shadow-float", focusRing, className)}>
        <AgentAvatar agent={agent} state={state} size={64} decorative className="block" />
      </PopoverTrigger>
      <PopoverContent side="top" align="end" aria-label={`Chat with ${agent.name}`} onOpenAutoFocus={(e) => (e.preventDefault(), pressed.current && (e.currentTarget as HTMLElement).querySelector("textarea")?.focus())} onInteractOutside={(e) => e.preventDefault()} className="flex h-[min(36rem,var(--radix-popover-content-available-height))] w-96 flex-col overflow-hidden rounded-xl p-0">
        <AgentScope agent={agent} state={state} asChild>
          <header className="flex items-center gap-2 bg-agent-soft p-4">
            <AgentIdentity agent={agent} state={state} className="flex-1" />
            <PopoverClose asChild><IconButton label="Close chat"><X /></IconButton></PopoverClose>
          </header>
        </AgentScope>
        <AgentChat {...chat} />
        {footer && <div className="border-t border-border px-4 py-2.5 text-center text-[13px] text-quiet">{footer}</div>}
      </PopoverContent>
    </Popover>
  )
}
