"use client"

import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { StateMark } from "@/components/troupe/state-mark"
import { Button } from "@/components/troupe/button"
import { Switch } from "@/components/troupe/switch"
import { cn } from "@/lib/utils"

export interface ScheduledRun {
  id: string
  agent: Agent
  task: string
  /** When it runs, the way a person would say it: "Every weekday at 7:30". */
  when: string
  /** The next time, written out: "Tomorrow, 7:30". */
  next?: string
  on: boolean
  /** How the last few runs went, oldest first. */
  history?: ("ok" | "failed" | "waiting")[]
  /** What the last one found or why it failed. */
  last?: string
}
export interface ScheduleProps extends Omit<React.ComponentProps<"ul">, "children" | "onToggle"> {
  runs: ScheduledRun[]
  onToggle: (id: string, on: boolean) => void
  onRunNow?: (id: string) => void
  onEdit?: (id: string) => void
}
const WORDS = { ok: "worked", failed: "failed", waiting: "waited for a person" }
/** Work that starts by itself: when, how it went lately, and a switch to stop it. */
export function Schedule({ runs, onToggle, onRunNow, onEdit, className, ...props }: ScheduleProps) {
  useAnnounce()
  if (!runs.length) return <p className={cn("border-y border-border py-8 text-center text-sm text-quiet", className)}>Nothing is scheduled.</p>
  return (
    <ul role="list" aria-label="Scheduled work" data-slot="schedule" className={cn("wrap-anywhere grid min-w-0 border-t border-border text-sm", className)} {...props}>
      {runs.map((r) => {
        const bad = r.history?.at(-1) === "failed"
        return (
          <li key={r.id} className="flex flex-wrap items-start gap-x-4 gap-y-3 border-b border-border py-4">
            <AgentAvatar agent={r.agent} state={r.on ? "idle" : "offline"} size={40} decorative />
            <div className="grid min-w-0 flex-[1_1_16rem] gap-1">
              <p className="font-medium wrap-anywhere">{r.task}</p>
              <p className="wrap-anywhere text-quiet">{r.agent.name}, {r.when.charAt(0).toLowerCase() + r.when.slice(1)}. {r.on ? r.next && `Next: ${r.next}` : "Paused"}</p>
              {r.history && r.history.length > 0 && (
                <p className="flex flex-wrap items-center gap-2">
                  <span role="img" aria-label={`Last ${r.history.length} runs: ${r.history.filter((h) => h === "ok").length} worked, ${r.history.filter((h) => h !== "ok").length} did not. The latest ${WORDS[r.history.at(-1)!]}.`} className="flex gap-1">{r.history.slice(-10).map((h, i) => <StateMark key={i} size={12} state={h === "ok" ? "done" : h === "failed" ? "error" : "waiting"} />)}</span>
                  {r.last && <span className={cn("min-w-0 wrap-anywhere", bad ? "text-alarm" : "text-quiet")}>{r.last}</span>}
                </p>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {onRunNow && <Button size="sm" variant="outline" onClick={() => (onRunNow(r.id), announce(`${r.agent.name} has started`))} aria-label={`Run now: ${r.task}`}>Run now</Button>}
              {onEdit && <Button size="sm" variant="ghost" onClick={() => onEdit(r.id)} aria-label={`Edit: ${r.task}`}>Edit</Button>}
              <Switch checked={r.on} onCheckedChange={(on) => onToggle(r.id, on)} aria-label={`Run on schedule: ${r.task}`} className="ms-1" />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
