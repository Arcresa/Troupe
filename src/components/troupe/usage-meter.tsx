"use client"

import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { useSeen } from "@/hooks/troupe/use-seen"
import { AgentScope } from "@/components/troupe/agent-scope"
import { cn } from "@/lib/utils"

export interface UsageMeterProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** What is used up: "Budget for December". */
  label: string
  limit: number
  /** Who used how much. */
  parts: { agent: Agent; amount: number }[]
  format?: (n: number) => string
  /** What it will come to if things go on like this. */
  expected?: number
  /** When it starts again: "Starts again on 1 January". */
  resets?: string
}
const plain = (n: number) => n.toLocaleString("en", { maximumFractionDigits: 2 })
/** How much of an allowance is gone, who used it, and where it is heading. */
export function UsageMeter({ label, limit, parts, format = plain, expected, resets, className, ...props }: UsageMeterProps) {
  const id = React.useId()
  const { ref, seen } = useSeen<HTMLDivElement>()
  const used = parts.reduce((s, p) => s + p.amount, 0)
  const scale = Math.max(limit, used, expected ?? 0) || 1
  const over = used > limit
  const heading = expected !== undefined && expected > limit
  return (
    <section aria-labelledby={id} data-slot="usage-meter" className={cn("wrap-anywhere grid min-w-0 content-start gap-3 text-sm", className)} {...props}>
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"><h3 id={id} className="font-medium">{label}</h3>{resets && <span className="text-[13px] text-quiet">{resets}</span>}</header>
      <p className="font-heading text-2xl font-semibold tabular-nums">{format(used)}<span className="font-sans text-sm font-normal tracking-normal text-quiet"> of {format(limit)}</span></p>
      <div ref={ref} aria-hidden className="relative h-6">
        <span className="absolute inset-y-0 start-0 bg-input [mask:var(--tp-dots-1)]" style={{ width: `${(limit / scale) * 100}%` }} />
        <span className={cn("absolute inset-0 flex gap-px", seen ? "tp-grow-x" : "opacity-0")}>{parts.map((p) => <AgentScope key={p.agent.id} agent={p.agent} asChild><span className="h-full bg-agent-ink" style={{ width: `${(p.amount / scale) * 100}%` }} /></AgentScope>)}</span>
        {expected !== undefined && <span className="absolute -inset-y-1 w-0.5 bg-foreground" style={{ insetInlineStart: `${(expected / scale) * 100}%` }} />}
        {scale > limit && <span className="absolute -inset-y-1 border-s-2 border-dashed border-destructive" style={{ insetInlineStart: `${(limit / scale) * 100}%` }} />}
      </div>
      {(over || expected !== undefined) && <p className={cn(over || heading ? "font-medium text-alarm" : "text-quiet")}>{over ? `${format(used - limit)} over the limit. Agents have stopped spending.` : heading ? `Heading for ${format(expected!)}, which is ${format(expected! - limit)} too much.` : `Heading for ${format(expected!)} by the end.`}</p>}
      <ul role="list" aria-label={`${label}, by agent`} className="grid border-t border-border">{parts.map((p) => <AgentScope key={p.agent.id} agent={p.agent} asChild><li className="flex items-center gap-2.5 border-b border-border py-2"><span aria-hidden className="size-3 bg-agent-ink" /><span className="min-w-0 flex-1 truncate">{p.agent.name}</span><span className="tabular-nums">{format(p.amount)}</span><span className="w-10 text-end text-quiet tabular-nums">{used ? Math.round((p.amount / used) * 100) : 0}%</span></li></AgentScope>)}</ul>
    </section>
  )
}
