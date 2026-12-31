"use client"

import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { useFlip } from "@/hooks/troupe/use-flip"
import { AgentAvatarStack } from "@/components/troupe/agent-avatar-stack"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Approval, type ApprovalDecision, type ApprovalProps } from "@/components/troupe/approval"
import { EmptyState } from "@/components/troupe/empty-state"
import { cn } from "@/lib/utils"

export interface InboxItem extends Pick<ApprovalProps, "title" | "reason" | "facts" | "risk" | "approveLabel" | "allowAlways"> {
  id: string
  agent: Agent
  /** "12 minutes" — how long this agent has been stopped. */
  waiting: string
  decision?: ApprovalDecision | null
}

/** Every agent that is stopped and needs a person, longest wait first. */
export function ApprovalInbox({ items, onDecide, title = "Waiting for you", className, ...props }: { items: InboxItem[]; onDecide: (id: string, decision: ApprovalDecision) => void; title?: string } & Omit<React.ComponentProps<"section">, "title">) {
  const id = React.useId()
  const list = useFlip<HTMLUListElement>(items)
  const open = items.filter((i) => !i.decision)
  return (
    <section aria-labelledby={id} data-slot="approval-inbox" className={cn("grid gap-4", className)} {...props}>
      <header className="flex items-center justify-between gap-4">
        <div>
          <h2 id={id} className="font-heading text-xl font-semibold">{title}</h2>
          <p className="text-sm text-quiet">{open.length ? `${open.length} ${open.length === 1 ? "decision is" : "decisions are"} holding up work` : "No agent is held up"}</p>
        </div>
        {open.length > 0 && <AgentAvatarStack agents={[...new Map(open.map((i) => [i.agent.id, { ...i.agent, state: "waiting" as const }])).values()]} />}
      </header>
      {items.length ? (
        <ul ref={list} role="list" className="grid gap-5">
          {items.map(({ id: itemId, agent, waiting, decision, ...ask }) => (
            <li key={itemId} data-flip={itemId}>
              <AgentScope agent={agent} state={decision ? "working" : "waiting"} className="grid gap-1.5">
                {!decision && <p className="text-[13px] text-quiet"><span className="font-medium text-foreground">{agent.name}</span> has waited {waiting}</p>}
                <Approval {...ask} carry={false} headingLevel={3} decision={decision} onDecide={(d) => onDecide(itemId, d)} />
              </AgentScope>
            </li>
          ))}
        </ul>
      ) : <EmptyState title="Nothing needs you">Agents that stop for a decision will appear here.</EmptyState>}
    </section>
  )
}
