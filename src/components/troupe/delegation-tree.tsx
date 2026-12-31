"use client"

import * as React from "react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { Button, focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface Delegation {
  id: string
  agent: Agent
  /** What it was asked to do. */
  task: string
  state: AgentState
  /** What it does right now, in place of the state's own word. */
  activity?: string
  /** Whom it asked in turn. */
  asked?: Delegation[]
}
export interface DelegationTreeProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  /** Names the job. */
  label: string
  /** The one that was asked first. */
  root: Delegation
  value?: string
  /** Makes every entry a button, and is called with its id. */
  onSelect?: (id: string) => void
}

/** Who asked whom to do what. The lines of those at work are alive. */
export function DelegationTree({ label, root, value, onSelect, className, ...props }: DelegationTreeProps) {
  const busy = (d: Delegation) => ["thinking", "working", "speaking", "listening"].includes(d.state)
  const node = (d: Delegation, deep: number, last = true): React.ReactNode => {
    const face = (
      <>
        <AgentAvatar agent={d.agent} state={d.state} size={deep ? 40 : 52} decorative className="shrink-0" />
        <span className="grid min-w-0 flex-1 gap-0.5"><span className={cn("truncate font-medium", !deep && "font-heading text-base")}>{d.agent.name}</span><span className="text-pretty text-muted-foreground">{d.task}</span></span>
        <AgentStateLabel state={d.state} className="shrink-0">{d.activity}</AgentStateLabel>
      </>
    )
    const box = cn("flex min-h-16 w-full items-center gap-3 rounded-md border border-border bg-card p-2.5 text-start", d.id === value && "border-foreground")
    return (
      <AgentScope key={d.id} agent={d.agent} state={d.state} asChild>
        <li className="tp-cascade relative" style={{ "--i": deep } as React.CSSProperties}>
          {/* From the one who asked, down and across to the one who was asked. */}
          {deep > 0 && (
            <>
              <svg aria-hidden className="pointer-events-none absolute -start-7 -top-2.5 h-[2.625rem] w-7 text-input rtl:-scale-x-100"><path d="M.5 0V41.5H28" fill="none" stroke={busy(d) ? "var(--foreground)" : "currentColor"} strokeDasharray={busy(d) ? "5 5" : undefined} className={cn(busy(d) && "tp-flow")} /></svg>
              {!last && <span aria-hidden className="absolute -start-7 top-8 -bottom-2.5 w-px bg-input" />}
            </>
          )}
          {onSelect ? <Button variant="bare" aria-current={d.id === value || undefined} onClick={() => onSelect(d.id)} className={cn(box, "transition-colors hover:bg-muted", focusRing)}>{face}</Button> : <div className={box}>{face}</div>}
          {!!d.asked?.length && (
            <ul role="list" aria-label={`${d.agent.name} asked`} className="ms-6 grid gap-2.5 pt-2.5 ps-7">
              {d.asked.map((c, i) => node(c, deep + 1, i === d.asked!.length - 1))}
            </ul>
          )}
        </li>
      </AgentScope>
    )
  }
  return <div data-slot="delegation-tree" className={cn("min-w-0 text-sm", className)} {...props}><ul role="list" aria-label={label}>{node(root, 0)}</ul></div>
}
