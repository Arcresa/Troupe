"use client"

import * as React from "react"
import { Hand, Lock, Undo2 } from "lucide-react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Button } from "@/components/troupe/button"
import { Presence } from "@/components/troupe/presence"
import { StateMark } from "@/components/troupe/state-mark"
import { cn } from "@/lib/utils"

export interface BrowserStep {
  id: string
  /** What it does there: "Choose Thursday". */
  title: string
  state: "todo" | "now" | "done" | "stuck"
}
export interface AgentBrowserProps extends Omit<React.ComponentProps<"section">, "title"> {
  agent: Agent
  state?: AgentState
  /** What it is there for: "Book the model room". */
  title: string
  /** The address of the page. */
  address: string
  /** Where its pointer is, in percent from the left and the top. */
  at?: [x: number, y: number]
  /** What it does this moment: "Typing". */
  doing?: string
  steps: BrowserStep[]
  /** Who has the page. While the agent has it, people can look but not press. */
  hands: "agent" | "you"
  /** Called when the page changes hands. */
  onHandsChange: (hands: "agent" | "you") => void
  /** The page itself. */
  children: React.ReactNode
}
const MARK = { todo: "idle", now: "working", done: "done", stuck: "error" } as const
/** An agent that uses a website the way a person does. You see where it points, and one press gives the page to you. */
export function AgentBrowser({ agent, state = "working", title, address, at, doing, steps, hands, onHandsChange, className, children, ...props }: AgentBrowserProps) {
  const id = React.useId()
  const its = hands === "agent"
  const left = steps.filter((s) => s.state !== "done").length
  const busy = its && left > 0 && state !== "waiting"
  return (
    <AgentScope agent={agent} state={its ? state : "idle"} asChild>
      <section aria-labelledby={id} data-slot="agent-browser" data-hands={hands} className={cn("wrap-anywhere @container min-w-0 text-sm", className)} {...props}>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 @3xl:grid-cols-[minmax(0,1fr)_16rem]">
          <div className={cn("flex min-w-0 flex-col border bg-card", busy ? "tp-live border-transparent" : "border-input")}>
            <div className="flex min-h-12 items-center gap-2 border-b border-border bg-muted px-3"><span aria-hidden className="flex gap-1.5 pe-1">{[0, 1, 2].map((n) => <span key={n} className="size-2 border border-input" />)}</span><p dir="ltr" className="flex h-8 min-w-0 flex-1 items-center gap-2 bg-background px-3 text-[13px]"><Lock aria-hidden className="size-3 shrink-0 text-quiet" /><span className="truncate"><span className="sr-only">Address: </span>{address}</span></p></div>
            <Presence people={its && at ? [{ id: agent.id, name: agent.name, at, doing, agent }] : []} className="grow">
              <div inert={its} className="h-full">{children}</div>
            </Presence>
          </div>
          <div className="grid content-start gap-5">
            <div className="grid gap-3"><AgentAvatar agent={agent} state={its ? state : "idle"} size={64} decorative /><h2 id={id} className="font-heading text-xl leading-tight font-semibold">{title}</h2><p role="status" className="text-quiet">{!its ? "You have the page. Nothing happens by itself." : left ? `${agent.name} has the page. ${left} ${left === 1 ? "step" : "steps"} to go.` : "Done. Look it over."}</p></div>
            <ol className="grid border-y border-border py-1.5">{steps.map((s) => <li key={s.id} aria-current={s.state === "now" ? "step" : undefined} className={cn("flex min-h-8 items-center gap-2.5", s.state === "todo" && "text-quiet", s.state === "now" && "font-medium")}><StateMark state={s.state === "now" && !its ? "idle" : MARK[s.state]} size={14} className="shrink-0" />{s.title}<span className="sr-only">{s.state === "done" ? ", done" : s.state === "stuck" ? ", stuck" : ""}</span></li>)}</ol>
            <Button variant={its ? "outline" : "agent"} onClick={() => onHandsChange(its ? "you" : "agent")}>{its ? <><Hand /> Take over</> : <><Undo2 /> Give it back</>}</Button>
          </div>
        </div>
      </section>
    </AgentScope>
  )
}
