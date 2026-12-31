"use client"

import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { useFlip } from "@/hooks/troupe/use-flip"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { cn } from "@/lib/utils"

export interface Vote {
  agent: Agent
  /** The option it is for. Leave it out while it has not decided. */
  for?: string
  /** Why, in a few words. */
  why?: string
  /** It changed its mind since the last round. */
  moved?: boolean
}
export interface VoteTallyProps extends React.ComponentProps<"div"> {
  /** What is voted on. Names the table. */
  label: string
  /** What can be voted for. */
  options: { id: string; label: string }[]
  /** One for each agent. */
  votes: Vote[]
}
/** Who is for what. Every vote is somebody standing there, with a reason, not only a number. */
export function VoteTally({ label, options, votes, className, ...props }: VoteTallyProps) {
  const host = useFlip<HTMLDivElement>(votes.map((v) => v.agent.id + v.for).join())
  const counts = options.map((o) => votes.filter((v) => v.for === o.id).length)
  const most = Math.max(...counts)
  // Two that are level are both not ahead.
  const clear = counts.filter((c) => c === most).length === 1
  const row = (id: string | undefined, name: string) => {
    const here = votes.filter((v) => (id ? v.for === id : !v.for || !options.some((o) => o.id === v.for)))
    if (!id && !here.length) return null
    const ahead = !!id && here.length === most && clear
    return (
      <div key={id ?? "-"} role="listitem" className="grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-3 border-t border-border py-4 @2xl:grid-cols-[12rem_minmax(0,1fr)]">
        <div className="flex items-baseline gap-3 @2xl:grid @2xl:content-start @2xl:gap-0.5"><p className={cn("font-heading text-lg leading-tight font-semibold", (clear ? !ahead : !here.length) && "text-quiet")}>{name}</p><p className="text-[13px] text-quiet">{here.length} of {votes.length}{ahead && ", ahead"}</p></div>
        <ul role="list" className="grid min-h-12 content-start gap-2">
          {here.map((v) => (
            <AgentScope key={v.agent.id} agent={v.agent} asChild>
              <li data-flip={v.agent.id} className="flex min-w-0 items-center gap-3"><AgentAvatar agent={v.agent} size={44} decorative className="shrink-0" /><span className="min-w-0"><span className="font-medium text-agent-ink">{v.agent.name}</span>{v.moved && <span className="ms-2 text-[13px] text-quiet">changed its mind</span>}{v.why && <span className="block text-pretty">{v.why}</span>}</span></li>
            </AgentScope>
          ))}
          {!here.length && <li className="self-center text-quiet">Nobody</li>}
        </ul>
      </div>
    )
  }
  return <div ref={host} role="list" aria-label={label} data-slot="vote-tally" className={cn("wrap-anywhere @container min-w-0 border-b border-border text-sm", className)} {...props}>{options.map((o) => row(o.id, o.label))}{row(undefined, "Not sure yet")}</div>
}
