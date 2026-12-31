import * as React from "react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { cn } from "@/lib/utils"

export interface AgentIdentityProps extends React.ComponentProps<"div"> {
  agent: Agent
  state?: AgentState
  /** What it is doing, in place of the state's default word. */
  activity?: string
  size?: "sm" | "md" | "lg"
  /** Leave the state out where it is shown elsewhere. */
  showState?: boolean
}

/** Face, name, purpose, state: the full introduction, in one order everywhere. */
export function AgentIdentity({ agent, state = "idle", activity, size = "md", showState = true, className, children, ...props }: AgentIdentityProps) {
  return (
    <AgentScope agent={agent} state={state} data-slot="agent-identity" className={cn("flex min-w-0 items-center gap-3", className)} {...props}>
      <AgentAvatar agent={agent} state={state} size={{ sm: 32, md: 44, lg: 72 }[size]} decorative />
      <div className="grid min-w-0 flex-1">
        <span className={cn("truncate font-semibold", size === "lg" ? "font-heading text-xl" : "text-sm")}>{agent.name}</span>
        {agent.role && size !== "sm" && <span className="truncate text-[13px] text-quiet">{agent.role}</span>}
        {showState && <AgentStateLabel state={state}>{activity}</AgentStateLabel>}
      </div>
      {children}
    </AgentScope>
  )
}
