"use client"

import * as React from "react"
import { type Agent, AGENT_STATE_INFO, type AgentState, mostUrgent } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { cn } from "@/lib/utils"

export interface AgentAvatarStackProps extends React.ComponentProps<"span"> {
  agents: (Pick<Agent, "id" | "name" | "avatar"> & { state?: AgentState })[]
  size?: number
  max?: number
}

/** A group reads as one image: who is in it, and the state that matters most. */
export function AgentAvatarStack({ agents, size = 32, max = 4, className, ...props }: AgentAvatarStackProps) {
  const shown = agents.slice(0, agents.length > max ? max - 1 : max)
  const rest = agents.length - shown.length
  const state = mostUrgent(agents.map((a) => a.state ?? "idle"))
  const who = agents.filter((a) => (a.state ?? "idle") === state).map((a) => a.name)
  const label = `${agents.map((a) => a.name).join(", ")}. ${who.length === agents.length ? "All" : who.join(", ")}: ${AGENT_STATE_INFO[state].label.toLowerCase()}`
  return (
    <span role="img" aria-label={label} data-slot="agent-avatar-stack" className={cn("inline-flex items-center gap-px", className)} {...props}>
      {shown.map((a) => <AgentAvatar key={a.id} agent={a} state={a.state} size={size} decorative />)}
      {rest > 0 && <span aria-hidden className="grid place-items-center bg-secondary text-[13px] font-medium" style={{ width: size, height: size }}>+{rest}</span>}
    </span>
  )
}
