"use client"

import { AGENT_STATE_INFO, type AgentState } from "@/lib/troupe/agent"
import { focusRing } from "@/components/troupe/button"
import { StateMark } from "@/components/troupe/state-mark"
import { cn } from "@/lib/utils"

/** One line for a page header: how many are in each state, most urgent first. */
export function FleetSummary({ fleet, className }: { fleet: { state: AgentState }[]; className?: string }) {
  const order: AgentState[] = ["waiting", "error", "working", "thinking", "done"]
  const counts = order.map((s) => [s, fleet.filter((f) => f.state === s).length] as const).filter(([, n]) => n)
  return (
    <ul role="list" aria-label="Agents by state" className={cn("flex flex-wrap gap-x-4 gap-y-1 text-sm", className)}>
      {counts.map(([s, n]) => <li key={s} className={cn("flex items-center gap-1.5 rounded-md", focusRing)}><StateMark state={s} size={14} /><span className="tabular-nums">{n}</span> {AGENT_STATE_INFO[s].label.toLowerCase()}</li>)}
    </ul>
  )
}
