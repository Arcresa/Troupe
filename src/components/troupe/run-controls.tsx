"use client"

import * as React from "react"
import { Pause, Play, Square } from "lucide-react"
import type { AgentState } from "@/lib/troupe/agent"
import { announce } from "@/hooks/troupe/use-announce"
import { useAgentScope } from "@/components/troupe/agent-scope"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { Button } from "@/components/troupe/button"
import { Swap } from "@/components/troupe/swap"
import { cn } from "@/lib/utils"

export interface RunControlsProps extends React.ComponentProps<"div"> {
  state: AgentState
  activity?: string
  /** Short facts about the run: elapsed time, money spent. */
  facts?: string[]
  paused?: boolean
  onPauseChange?: (paused: boolean) => void
  onStop?: () => void
}

/** Pause and stop, always in reach while something runs. */
export function RunControls({ state, activity, facts, paused, onPauseChange, onStop, className, ...props }: RunControlsProps) {
  const { agent } = useAgentScope()
  const name = agent?.name ?? "Agent"
  return (
    <div role="group" aria-label={`${name}'s run`} data-slot="run-controls" className={cn("flex min-h-12 flex-wrap items-center gap-x-4 gap-y-1 rounded-md bg-muted py-1.5 ps-5 pe-2 text-sm", className)} {...props}>
      <AgentStateLabel state={paused ? "offline" : state} className="flex-1">{paused ? "Paused" : activity}</AgentStateLabel>
      {facts?.map((f, i) => <span key={i} className="text-[13px] text-quiet tabular-nums">{f}</span>)}
      <span className="flex gap-1">
        {onPauseChange && <Button size="sm" variant="secondary" onClick={() => (onPauseChange(!paused), announce(`${name} ${paused ? "resumed" : "paused"}`))}><Swap on={!!paused}>{[<Pause key="a" />, <Play key="b" />]}</Swap>{paused ? "Resume" : "Pause"}</Button>}
        {onStop && <Button size="sm" variant="outline" onClick={() => (onStop(), announce(`${name} stopped`))}><Square className="fill-current" /> Stop</Button>}
      </span>
    </div>
  )
}
