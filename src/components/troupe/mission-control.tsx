"use client"

import * as React from "react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentCard } from "@/components/troupe/agent-card"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { Button } from "@/components/troupe/button"
import { Progress } from "@/components/troupe/progress"
import { cn } from "@/lib/utils"

export interface FleetAgent {
  agent: Agent
  state: AgentState
  task: string
  activity?: string
  progress?: number
  /** Spent or elapsed, already formatted. */
  cost?: string
  elapsed?: string
}

export interface MissionControlProps extends Omit<React.ComponentProps<"section">, "title" | "onSelect"> {
  title?: string
  fleet: FleetAgent[]
  onOpen: (agentId: string) => void
  actions?: React.ReactNode
}

const GROUPS: { title: string; states: AgentState[] }[] = [
  { title: "Need you", states: ["waiting", "error"] },
  { title: "Running", states: ["working", "thinking", "speaking", "listening"] },
  { title: "Finished", states: ["done"] },
  { title: "Resting", states: ["idle", "offline"] },
]

/** Many agents at once, sorted by how much they need a person rather than by name. */
export function MissionControl({ title = "All agents", fleet, onOpen, actions, className, ...props }: MissionControlProps) {
  const id = React.useId()
  const groups = GROUPS.map((g) => ({ ...g, agents: fleet.filter((f) => g.states.includes(f.state)) })).filter((g) => g.agents.length)
  return (
    <section aria-labelledby={id} data-slot="mission-control" className={cn("@container grid gap-6", className)} {...props}>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={id} className="font-heading text-2xl font-semibold">{title}</h2>
        {actions}
      </header>
      {groups.map((g) => (
        <section key={g.title} aria-label={g.title} className="grid gap-2.5">
          <h3 className="text-sm font-medium text-quiet">{g.title} <span className="tabular-nums">({g.agents.length})</span></h3>
          <ul role="list" className={cn("grid gap-3", g.title === "Need you" ? "@3xl:grid-cols-2" : "@xl:grid-cols-2 @4xl:grid-cols-3")}>
            {g.agents.map((f) => {
              const urgent = g.title === "Need you"
              return (
                <li key={f.agent.id}>
                  <AgentScope agent={f.agent} state={f.state} asChild>
                    <AgentCard data-avatar-host="" className={cn("relative flex h-full gap-4 p-5 has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-2 has-[button:focus-visible]:outline-ring", urgent && "bg-agent-soft inset-ring inset-ring-agent-line")}>
                      <AgentAvatar agent={f.agent} state={f.state} size={urgent ? 88 : 56} decorative />
                      <div className="grid min-w-0 flex-1 content-start gap-1">
                        <h4 className="font-semibold">
                          {/* The name opens the agent; its hit area covers the card. */}
                          <Button variant="bare" onClick={() => onOpen(f.agent.id)} className={cn("text-start outline-none after:absolute after:inset-0 hover:underline")}>{f.agent.name}</Button>
                        </h4>
                        <p className="line-clamp-2 text-sm">{f.task}</p>
                        <AgentStateLabel state={f.state} className="mt-0.5">{f.activity}</AgentStateLabel>
                        {(f.elapsed || f.cost) && <p className="flex gap-4 text-[13px] text-quiet tabular-nums">{f.elapsed && <span>{f.elapsed}</span>}{f.cost && <span>{f.cost}</span>}</p>}
                        {urgent && <Button aria-hidden tabIndex={-1} size="sm" variant="agent" className="mt-2 w-fit" onClick={() => onOpen(f.agent.id)}>{f.state === "error" ? "See what went wrong" : "Decide"}</Button>}
                      </div>
                      {f.progress !== undefined && <Progress label={`${f.agent.name}'s progress`} value={f.progress} className="absolute inset-x-5 bottom-2.5 h-1 w-auto" />}
                    </AgentCard>
                  </AgentScope>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </section>
  )
}
