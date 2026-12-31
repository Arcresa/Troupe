"use client"

import * as React from "react"
import { ArrowRight } from "lucide-react"
import type { Agent } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { cn } from "@/lib/utils"

/** Work passes from one agent to another, with the brief that went along. */
export function Handoff({ from, to, brief, className, ...props }: { from: Agent; to: Agent; brief: string } & React.ComponentProps<"div">) {
  return (
    <div data-slot="handoff" className={cn("wrap-anywhere flex items-start gap-3 text-sm", className)} {...props}>
      <span aria-hidden className="flex shrink-0 items-center gap-1">
        <AgentAvatar agent={from} state="done" size={28} decorative />
        <ArrowRight className="size-4 text-quiet rtl:rotate-180" />
        <AgentAvatar agent={to} state="listening" size={28} decorative />
      </span>
      <p className="min-w-0 pt-1"><span className="font-semibold">{from.name}</span> handed over to <span className="font-semibold">{to.name}</span>: <span className="text-quiet">{brief}</span></p>
    </div>
  )
}
