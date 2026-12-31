"use client"

import * as React from "react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { useArrival } from "@/components/troupe/arrivals"
import { cn } from "@/lib/utils"

export interface AgentMessageProps extends React.ComponentProps<"article"> {
  agent: Agent
  state?: AgentState
  /** Specific progress such as "Reading 14 files". */
  activity?: string
  /** Hide the name row when the previous message is from the same agent. */
  continued?: boolean
}

/** What an agent said and did. Open on the page, because it can hold anything. */
export function AgentMessage({ agent, state = "idle", activity, continued, className, children, ...props }: AgentMessageProps) {
  const live = state !== "idle" && state !== "done"
  const arrival = useArrival()
  return (
    <AgentScope agent={agent} state={state} asChild>
      <article data-slot="agent-message" className={cn(arrival, "grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 max-sm:grid-cols-[1.75rem_minmax(0,1fr)] max-sm:gap-x-2.5", className)} {...props}>
        {continued ? <span /> : <AgentAvatar agent={agent} state={state} decorative className="size-9! max-sm:size-7!" />}
        <div className="grid min-w-0 content-start gap-3">
          <div className={cn("flex min-h-6 flex-wrap items-center gap-x-2.5", continued && "sr-only")}>
            <h3 className="min-w-0 text-sm font-semibold wrap-anywhere">{agent.name}<span className="sr-only"> said</span></h3>
            {live && <AgentStateLabel state={state}>{activity}</AgentStateLabel>}
          </div>
          {children}
        </div>
      </article>
    </AgentScope>
  )
}
