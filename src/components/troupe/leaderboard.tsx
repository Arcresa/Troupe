"use client"

import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { useFlip } from "@/hooks/troupe/use-flip"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Ticker } from "@/components/troupe/ticker"
import { cn } from "@/lib/utils"

export interface LeaderboardProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** Says what counts: "Tasks finished this month". */
  label: string
  /** In any order. They are put in place by their score. */
  entries: { id: string; name: string; agent?: Agent; score: number; /** The place before, to show who went up. */ was?: number; note?: string }[]
  format?: (n: number) => string
  /** Less is better, as with cost or time. */
  least?: boolean
}
const plainNumber = (n: number) => n.toLocaleString("en")

/** Who did most, in order. When the scores change, the rows glide to their new places. */
export function Leaderboard({ label, entries, format = plainNumber, least, className, ...props }: LeaderboardProps) {
  const order = [...entries].sort((a, b) => (least ? a.score - b.score : b.score - a.score))
  const list = useFlip<HTMLOListElement>(order.map((e) => e.id).join())
  const top = Math.max(...entries.map((e) => e.score), 1)
  return (
    <section aria-label={label} data-slot="leaderboard" className={cn("min-w-0 text-sm", className)} {...props}>
      <h3 className="pb-2 font-medium">{label}</h3>
      <ol ref={list} className="border-b border-border">
        {order.map((e, i) => {
          const up = e.was === undefined ? 0 : e.was - (i + 1)
          return (
            <AgentScope key={e.id} agent={e.agent} asChild>
              <li data-flip={e.id} className="grid grid-cols-[2.25rem_auto_minmax(0,1fr)_auto] items-center gap-x-3 border-t border-border bg-background py-2.5">
                <span className={cn("font-heading leading-none font-semibold tabular-nums", i ? "text-xl text-quiet" : "text-3xl")}>{i + 1}</span>
                {e.agent ? <AgentAvatar agent={e.agent} size={i ? 36 : 52} decorative className="transition-[width,height]" /> : <span />}
                <span className="min-w-0"><span className="flex items-baseline gap-2"><span className="truncate font-medium">{e.name}</span>{up !== 0 && <span className={cn("text-[13px] tabular-nums", up > 0 ? "text-success" : "text-quiet")}><span aria-hidden>{up > 0 ? "▲" : "▼"} {Math.abs(up)}</span><span className="sr-only">{up > 0 ? "up" : "down"} {Math.abs(up)}</span></span>}{e.note && <span className="truncate text-quiet max-sm:hidden">{e.note}</span>}</span><span aria-hidden className="mt-1.5 block h-1.5 bg-muted"><span className="block h-full bg-agent-ink transition-[width] duration-500 ease-[steps(12)] motion-reduce:transition-none" style={{ width: `${(e.score / top) * 100}%` }} /></span></span>
                <span className="font-medium tabular-nums"><Ticker value={e.score} format={format} /></span>
              </li>
            </AgentScope>
          )
        })}
      </ol>
    </section>
  )
}
