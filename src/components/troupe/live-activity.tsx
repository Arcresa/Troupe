"use client"

import * as React from "react"
import { type Agent, AGENT_STATE_INFO, type AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Roll } from "@/components/troupe/roll"
import { StateMark } from "@/components/troupe/state-mark"
import { cn } from "@/lib/utils"

export interface LiveActivityProps extends Omit<React.ComponentProps<"div">, "title"> {
  agent: Agent
  state?: AgentState
  /** What it is about: "Nine options for the library". */
  title: string
  /** What happens now: "Testing option 6". */
  step?: string
  /** How far it is, from 0 to 100. */
  progress?: number
  /** When it is likely to be ready: "about 4 min". */
  left?: string
  /** A line for a menu bar, or a card for a locked phone. */
  size?: "line" | "card"
  /** Buttons for the moment it needs somebody. */
  children?: React.ReactNode
}
/** Work that goes on while people do something else, small enough for a menu bar or a locked phone. One look is enough. */
export function LiveActivity({ agent, state = "working", title, step, progress, left, size = "card", children, className, ...props }: LiveActivityProps) {
  const dots = size === "line" ? 10 : 24
  const full = progress === undefined ? 0 : Math.round((Math.min(100, Math.max(0, progress)) / 100) * dots)
  const bar = progress !== undefined && (
    <span role="progressbar" aria-label={title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)} className={cn("flex gap-[3px]", size === "line" ? "w-20" : "w-full")}>
      {Array.from({ length: dots }, (_, i) => <span key={i} className={cn("flex-1 transition-colors", size === "line" ? "h-1.5" : "h-2", i < full ? "bg-agent forced-colors:bg-[Highlight]" : "bg-agent/25", i === full && AGENT_STATE_INFO[state].busy && "tp-blink")} />)}
    </span>
  )
  if (size === "line")
    return (
      <AgentScope agent={agent} state={state} asChild>
        <div data-slot="live-activity" className={cn("dark inline-flex h-9 max-w-full border border-white/12 min-w-0 items-center gap-2.5 bg-[#0e0e0d] ps-1 pe-3 text-[13px] text-foreground", className)} {...props}>
          <AgentAvatar agent={agent} state={state} size={28} frame="none" decorative className="shrink-0" />
          <span className="min-w-0 truncate"><span className="sr-only">{agent.name}, {title}: </span><Roll>{step ?? AGENT_STATE_INFO[state].label}</Roll></span>
          {state === "waiting" ? <StateMark state={state} size={14} className="tp-blink" /> : bar}{left && <span className="shrink-0 text-quiet tabular-nums">{left}</span>}
        </div>
      </AgentScope>
    )
  return (
    <AgentScope agent={agent} state={state} asChild>
      <div data-slot="live-activity" className={cn("wrap-anywhere dark grid min-w-0 gap-3.5 border border-white/12 bg-[#0e0e0d] p-4 text-sm text-foreground", className)} {...props}>
        <div className="flex min-w-0 items-center gap-3.5">
          <AgentAvatar agent={agent} state={state} size={52} frame="none" decorative className="shrink-0" />
          <div className="grid min-w-0 flex-1 gap-0.5"><p className="font-semibold">{title}</p><p className="flex items-center gap-1.5 text-quiet"><StateMark state={state} size={14} /><Roll>{step ?? AGENT_STATE_INFO[state].label}</Roll></p></div>
          {left && <p className="shrink-0 self-start text-end text-[13px] text-quiet tabular-nums">{left}</p>}
        </div>
        {bar}
        {children && <div className="flex flex-wrap gap-2">{children}</div>}
      </div>
    </AgentScope>
  )
}
