"use client"

import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { cn } from "@/lib/utils"

export interface StickyNoteProps extends React.ComponentProps<"div"> {
  children: React.ReactNode
  /** Who wrote it: an agent, or the name of a person. */
  by?: Agent | string
  /** Its colour, one of the twelve tones. An agent's note has the agent's colour. */
  tone?: string
  /** Hangs a little crooked, in degrees. */
  tilt?: number
}
/** One thought on one square of paper. */
export function StickyNote({ children, by, tone = "ochre", tilt = 0, className, style, ...props }: StickyNoteProps) {
  const agent = typeof by === "object" ? by : undefined
  return (
    <AgentScope {...(agent ? { agent } : { tone })} asChild>
      <div data-slot="sticky-note" className={cn("wrap-anywhere relative flex aspect-square min-w-0 flex-col justify-between gap-3 bg-agent-soft p-3.5 text-sm text-foreground forced-colors:border", className)} style={{ ...style, rotate: tilt ? `${tilt}deg` : undefined }} {...props}>
        {/* The lower corner is folded up. */}
        <span aria-hidden className="absolute end-0 bottom-0 size-5 bg-background [clip-path:polygon(100%_0,100%_100%,0_100%)] rtl:-scale-x-100" /><span aria-hidden className="absolute end-0 bottom-0 size-5 bg-agent-line [clip-path:polygon(0_0,100%_0,0_100%)] rtl:-scale-x-100" />
        <div className="min-h-0 overflow-hidden font-heading text-[15px] leading-snug font-medium text-pretty">{children}</div>
        {by && <p className="flex items-center gap-1.5 pe-5 text-[13px]">{agent && <AgentAvatar agent={agent} size={20} frame="none" decorative />}<span className="truncate">{agent ? agent.name : (by as string)}</span></p>}
      </div>
    </AgentScope>
  )
}
