"use client"

import * as React from "react"
import { Check, Plus } from "lucide-react"
import type { Agent } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Badge } from "@/components/troupe/badge"
import { Button, focusRing } from "@/components/troupe/button"
import { DitherField } from "@/components/troupe/dither"
import { cn } from "@/lib/utils"

export interface AgentListingProps extends Omit<React.ComponentProps<"article">, "onSelect"> {
  agent: Agent
  /** What it does for you, in one or two sentences. */
  about: string
  /** What it is good at, in a word or two each. */
  skills?: string[]
  /** Who made it: "Halden" or "The community". */
  by?: string
  /** A plain fact that helps to choose: "Used in 14 studios". */
  fact?: string
  /** It already works here. */
  added?: boolean
  onAdd?: () => void
  /** Opens its page. The whole card becomes the target. */
  href?: string
  onSelect?: () => void
  headingLevel?: 2 | 3 | 4
}
/** An agent to take on: its form in a shop window, what it does, and a button to bring it in. */
export function AgentListing({ agent, about, skills, by, fact, added, onAdd, href, onSelect, headingLevel = 3, className, ...props }: AgentListingProps) {
  const H = `h${headingLevel}` as const
  const [near, setNear] = React.useState(false)
  const name = cn("after:absolute after:inset-0 after:z-1", focusRing, "focus-visible:outline-0 focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring")
  return (
    <AgentScope agent={agent} asChild>
      <article data-slot="agent-listing" onPointerEnter={() => setNear(true)} onPointerLeave={() => setNear(false)} onFocus={() => setNear(true)} onBlur={() => setNear(false)} className={cn("wrap-anywhere relative flex min-w-0 flex-col border border-border bg-card text-sm transition-colors duration-150", (href || onSelect) && "hover:border-input", className)} {...props}>
        <div className="dark relative grid h-44 place-items-center overflow-hidden bg-background">
          <DitherField from="bottom" strength={near ? 0.75 : 0.45} className="text-agent" />
          <AgentAvatar agent={agent} state={near ? "thinking" : "idle"} size={168} frame="none" decorative className="relative" />
        </div>
        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="grid gap-0.5"><H className="font-heading text-lg font-semibold">{href ? <a href={href} className={name}>{agent.name}</a> : onSelect ? <Button variant="bare" onClick={onSelect} className={cn(name, "text-start")}>{agent.name}</Button> : agent.name}</H>{agent.role && <p className="text-quiet">{agent.role}</p>}</div>
          <p>{about}</p>
          {skills && skills.length > 0 && <ul role="list" aria-label="Good at" className="flex flex-wrap gap-1.5">{skills.map((s) => <li key={s}><Badge>{s}</Badge></li>)}</ul>}
          <div className="mt-auto flex min-h-8 items-center justify-between gap-3 pt-1">
            <span className="min-w-0 text-[13px] text-quiet">{[by && `By ${by}`, fact].filter(Boolean).join(". ")}</span>
            {added ? <span className="flex shrink-0 items-center gap-1.5 font-medium text-success"><Check aria-hidden className="tp-stamp size-4" />Works here</span> : onAdd && <Button size="sm" variant="agent" className="relative z-2 shrink-0" onClick={onAdd} aria-label={`Bring in ${agent.name}`}><Plus /> Bring in</Button>}
          </div>
        </div>
      </article>
    </AgentScope>
  )
}
