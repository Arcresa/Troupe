"use client"

import * as React from "react"
import { useLeaving } from "@/hooks/troupe/use-leaving"
import { AGENT_STATE_INFO, mostUrgent, type Agent, type AgentState } from "@/lib/troupe/agent"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentAvatarStack } from "@/components/troupe/agent-avatar-stack"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { StateMark } from "@/components/troupe/state-mark"
import { Button, focusRing } from "@/components/troupe/button"
import { Progress } from "@/components/troupe/progress"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/troupe/popover"
import { Roll } from "@/components/troupe/roll"
import { cn } from "@/lib/utils"

export interface BackgroundRun {
  id: string
  agent: Agent
  state: AgentState
  /** What the whole job is. */
  task: string
  /** What it is doing at this moment, as a verb and a thing: "Reading sheet A-301". */
  activity?: string
  progress?: number
}
export interface BackgroundRunsProps {
  runs: BackgroundRun[]
  onOpen: (id: string) => void
  onStop?: (id: string) => void
  /** Clears a finished run from the list. */
  onDismiss?: (id: string) => void
  /** Shows the list from the start, until it is closed with its button. Focus stays where it is. */
  defaultOpen?: boolean
  className?: string
}
/** Work that goes on while people do something else: one quiet line that says what is happening now. Open it for the list. */
export function BackgroundRuns({ runs, onOpen, onStop, onDismiss, defaultOpen, className }: BackgroundRunsProps) {
  useAnnounce()
  const [open, setOpen] = React.useState(Boolean(defaultOpen))
  const byHand = React.useRef(false)
  const before = React.useRef<Map<string, AgentState> | null>(null)
  React.useEffect(() => {
    // Only news that matters to someone who is elsewhere: finished, stuck or waiting.
    if (before.current) for (const r of runs) if (before.current.get(r.id) !== r.state && ["waiting", "done", "error"].includes(r.state)) announce(`${r.agent.name} ${AGENT_STATE_INFO[r.state].spoken}: ${r.task}`)
    before.current = new Map(runs.map((r) => [r.id, r.state]))
  }, [runs])
  const rows = useLeaving(runs, (r) => r.id)
  if (!runs.length) return null
  const state = mostUrgent(runs.map((r) => r.state))
  const lead = runs.find((r) => r.state === state)!
  const needs = runs.filter((r) => r.state === "waiting").length
  const words = needs > 1 ? `${needs} agents need you` : state === "waiting" ? `${lead.agent.name} needs you` : (lead.activity ?? `${lead.agent.name}: ${AGENT_STATE_INFO[state].label.toLowerCase()}`)
  return (
    <Popover open={open} onOpenChange={(o) => ((byHand.current = true), setOpen(o))}>
      <PopoverTrigger data-slot="background-runs" className={cn("tp-press flex h-10 max-w-full min-w-0 items-center gap-2.5 rounded-lg border border-border bg-background ps-1.5 pe-3.5 text-sm hover:bg-muted", state === "waiting" && "border-warning", focusRing, className)}>
        <AgentAvatarStack agents={runs.map((r) => ({ ...r.agent, state: r.state }))} size={26} max={3} />
        <StateMark state={state} size={14} />
        <span className="min-w-0 truncate"><Roll>{words}</Roll></span>
        {runs.length > 1 && <span className="shrink-0 text-quiet tabular-nums">{runs.length}<span className="sr-only"> running in the background</span></span>}
      </PopoverTrigger>
      <PopoverContent align="end" aria-label="Background work" onOpenAutoFocus={(e) => !byHand.current && e.preventDefault()} onInteractOutside={(e) => !byHand.current && e.preventDefault()} className="max-h-[min(28rem,70dvh)] w-96 overflow-y-auto p-1.5">
        <ul role="list" className="grid">
          {rows.map(({ item: r, leaving }) => {
            const over = r.state === "done" || r.state === "error"
            return (
              <AgentScope key={r.id} agent={r.agent} state={r.state} asChild>
                <li inert={leaving} className={cn("grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 rounded-lg p-2.5 text-sm not-first:border-t not-first:border-border", leaving && "tp-leave")}>
                  <AgentAvatar agent={r.agent} state={r.state} size={36} decorative />
                  <div className="grid min-w-0 gap-1">
                    <p className="font-medium wrap-anywhere">{r.task}</p>
                    <AgentStateLabel state={r.state}>{r.activity}</AgentStateLabel>
                    {r.progress !== undefined && !over && <Progress label={r.task} value={r.progress} className="my-1" />}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <Button size="sm" variant={r.state === "waiting" ? "agent" : "outline"} onClick={() => onOpen(r.id)} aria-label={`${r.state === "waiting" ? "Answer" : "Open"}: ${r.task}`}>{r.state === "waiting" ? "Answer" : "Open"}</Button>
                      {onStop && !over && <Button size="sm" variant="ghost" onClick={() => onStop(r.id)} aria-label={`Stop: ${r.task}`}>Stop</Button>}
                      {onDismiss && over && <Button size="sm" variant="ghost" onClick={() => onDismiss(r.id)} aria-label={`Clear: ${r.task}`}>Clear</Button>}
                    </div>
                  </div>
                </li>
              </AgentScope>
            )
          })}
        </ul>
      </PopoverContent>
    </Popover>
  )
}
