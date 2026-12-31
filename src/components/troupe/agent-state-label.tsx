"use client"

import * as React from "react"
import { AGENT_STATE_INFO, type AgentState } from "@/lib/troupe/agent"
import { Roll } from "@/components/troupe/roll"
import { STATE_COLOUR, StateMark } from "@/components/troupe/state-mark"
import { cn } from "@/lib/utils"

export interface AgentStateLabelProps extends Omit<React.ComponentProps<"span">, "children"> {
  state: AgentState
  /** Replaces the default word with something more specific: "Reading 14 files". */
  children?: string
}

export function AgentStateLabel({ state, children, className, ...props }: AgentStateLabelProps) {
  const text = children ?? AGENT_STATE_INFO[state].label
  return (
    <span data-slot="agent-state" className={cn("inline-flex min-w-0 items-center gap-1.5 text-[13px] font-medium", STATE_COLOUR[state], className)} {...props}>
      <StateMark state={state} size={14} />
      <span className={cn("truncate", AGENT_STATE_INFO[state].busy && "tp-shimmer")}><Roll>{text}</Roll></span>
    </span>
  )
}
