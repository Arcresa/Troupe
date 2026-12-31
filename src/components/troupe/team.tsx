"use client"

import * as React from "react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentCard, AgentPanel } from "@/components/troupe/agent-card"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { Progress } from "@/components/troupe/progress"
import { cn } from "@/lib/utils"

export interface TeamMember {
  agent: Agent
  state: AgentState
  task: string
  activity?: string
  /** 0 to 100. Leave out when the length is unknown. */
  progress?: number
  /** Tool calls, findings or a result, shown when opened. */
  details?: React.ReactNode
}

/** Agents working in parallel under one lead. Each row opens to its own trail. */
export function Team({ members, label = "Agents on this task", className, ...props }: { members: TeamMember[]; label?: string } & React.ComponentProps<"ul">) {
  return (
    <ul role="list" aria-label={label} data-slot="team" className={cn("wrap-anywhere grid gap-2", className)} {...props}>
      {members.map((m) => {
        const row = (
          <>
            <AgentAvatar agent={m.agent} state={m.state} size={40} decorative />
            <span className="grid min-w-0 flex-1 gap-0.5">
              <span className="flex min-w-0 flex-wrap items-center gap-x-2">
                <span className="font-semibold">{m.agent.name}</span>
                <AgentStateLabel state={m.state}>{m.activity}</AgentStateLabel>
              </span>
              <span className="truncate text-[13px] text-quiet">{m.task}</span>
            </span>
          </>
        )
        return (
          <li key={m.agent.id}>
            <AgentScope agent={m.agent} state={m.state} asChild>
              <AgentCard className={cn("overflow-hidden", m.state === "waiting" && "bg-agent-soft inset-ring inset-ring-agent-line")}>
                {m.details ? (
                  <Disclosure>
                    <DisclosureTrigger className="rounded-xl p-3 pe-4">{row}</DisclosureTrigger>
                    <DisclosureContent><AgentPanel className="mt-0 grid gap-2">{m.details}</AgentPanel></DisclosureContent>
                  </Disclosure>
                ) : <div className="flex items-center gap-2.5 p-3 text-sm">{row}</div>}
                {m.progress !== undefined && m.state !== "done" && <Progress label={`${m.agent.name}'s progress`} value={m.progress} className="mx-4 mb-3 h-1 w-auto" />}
              </AgentCard>
            </AgentScope>
          </li>
        )
      })}
    </ul>
  )
}
