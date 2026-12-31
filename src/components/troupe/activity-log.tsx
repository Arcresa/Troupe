"use client"

import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { Badge } from "@/components/troupe/badge"
import { Button } from "@/components/troupe/button"
import { Segmented } from "@/components/troupe/segmented"
import { ScrollRegion } from "@/components/troupe/scroll-region"
import { Table } from "@/components/troupe/table"
import { cn } from "@/lib/utils"

export interface ActivityEntry {
  id: string
  time: string
  agent: Agent
  /** Past tense, with the object: "Sent 14 emails". */
  action: string
  /** Who let it happen. */
  by: "you" | "rule" | "nobody"
  result: "ok" | "failed" | "blocked"
  undo?: () => void
  undone?: boolean
}
const BY = { you: "You allowed it", rule: "Allowed by a rule", nobody: "No permission needed" }
const RESULT = { ok: ["success", "Worked"], failed: ["destructive", "Failed"], blocked: ["warning", "Blocked"] } as const

/** The record of what was done, who allowed it, and what can still be undone. */
export function ActivityLog({ entries, title = "Activity", className }: { entries: ActivityEntry[]; title?: string; className?: string }) {
  const [filter, setFilter] = React.useState("all")
  const shown = entries.filter((e) => filter === "all" || (filter === "you" ? e.by === "you" : e.result !== "ok"))
  return (
    <div data-slot="activity-log" className={cn("grid min-w-0 gap-3", className)}>
      <Segmented label={`Filter ${title.toLowerCase()}`} value={filter} onValueChange={setFilter} options={[{ value: "all", label: "Everything" }, { value: "you", label: "Allowed by you" }, { value: "problems", label: "Problems" }]} className="w-fit" />
      <ScrollRegion label={title} className="rounded-xl border border-border">
        <Table plain label={title} className="min-w-2xl">
          <thead>
            <tr className="bg-muted text-start text-[13px] text-quiet [&>th]:px-3 [&>th]:py-2 [&>th]:text-start [&>th]:font-medium">
              <th scope="col">Time</th><th scope="col">What happened</th><th scope="col">Permission</th><th scope="col">Result</th><th scope="col"><span className="sr-only">Undo</span></th>
            </tr>
          </thead>
          <tbody>
            {shown.map((e) => (
              <tr key={e.id} className="border-t border-border transition-colors duration-100 hover:bg-muted [&>td]:px-3 [&>td]:py-2">
                <td className="whitespace-nowrap text-quiet tabular-nums">{e.time}</td>
                <td><span className="flex items-center gap-2.5"><AgentAvatar agent={e.agent} size={24} decorative /><span><span className="font-medium">{e.agent.name}</span> {e.action}</span></span></td>
                <td className="whitespace-nowrap text-quiet">{e.result === "blocked" ? "Not permitted" : BY[e.by]}</td>
                <td><Badge variant={RESULT[e.result][0]}>{RESULT[e.result][1]}</Badge></td>
                <td className="text-end">{e.undone ? <span className="text-quiet">Undone</span> : e.undo && <Button size="sm" variant="outline" onClick={e.undo} aria-label={`Undo: ${e.action}`}>Undo</Button>}</td>
              </tr>
            ))}
            {!shown.length && <tr><td colSpan={5} className="px-3 py-8 text-center text-quiet">Nothing matches this filter.</td></tr>}
          </tbody>
        </Table>
      </ScrollRegion>
    </div>
  )
}
