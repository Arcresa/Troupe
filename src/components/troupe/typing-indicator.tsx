import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentAvatarStack } from "@/components/troupe/agent-avatar-stack"
import { cn } from "@/lib/utils"

export interface TypingIndicatorProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Who is about to say something. With nobody in it, nothing shows. */
  agents: Agent[]
  /** What they do, after their names: "are writing". Fits one or several when left out. */
  doing?: string
  /** Shows their forms. */
  faces?: boolean
}
const list = new Intl.ListFormat("en", { type: "conjunction" })

/** Somebody is about to answer. Three dots, their forms and their names. */
export function TypingIndicator({ agents, doing, faces = true, className, ...props }: TypingIndicatorProps) {
  const names = agents.length > 3 ? `${agents.length} agents` : list.format(agents.map((a) => a.name))
  return (
    <AgentScope agent={agents[0]} asChild>
    <div role="status" data-slot="typing-indicator" className={cn("flex min-h-9 items-center gap-2.5 text-sm text-muted-foreground", className)} {...props}>
      {agents.length > 0 && (
        <>
          {faces && <span aria-hidden className="tp-land"><AgentAvatarStack agents={agents.map((a) => ({ ...a, state: "thinking" as const }))} size={28} /></span>}
          <svg aria-hidden viewBox="0 0 26 8" className="h-2 w-6.5 shrink-0">{[0, 1, 2].map((i) => <rect key={i} x={i * 9} width="7" height="7" y=".5" fill={["var(--tone-body)", "var(--tone-near)", "var(--tone-far)"][i]} className="tp-dot forced-colors:fill-[CanvasText]" fillOpacity={1 - i * 0.3} style={{ animationDelay: `${i * 0.22 - 1}s` }} />)}</svg>
          <span className="tp-arrive">{names} {doing ?? (agents.length > 1 ? "are writing" : "is writing")}</span>
        </>
      )}
    </div>
    </AgentScope>
  )
}
