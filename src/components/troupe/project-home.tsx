"use client"

import * as React from "react"
import { ArrowRight } from "lucide-react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentHouse, type AgentHouseProps } from "@/components/troupe/agent-house"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Button } from "@/components/troupe/button"
import { type Massing, MassingModel } from "@/components/troupe/massing-model"
import { type Phase, PhasePlan } from "@/components/troupe/phase-plan"
import { cn } from "@/lib/utils"

export interface ProjectHomeProps extends Omit<React.ComponentProps<"div">, "title"> {
  name: string
  /** Where it is, and for whom. */
  place?: string
  massing: Massing
  /** Plain numbers people ask for first. */
  facts: { label: string; value: string }[]
  /** What waits for the reader, most urgent first. */
  needs: { id: string; agent: Agent; state?: AgentState; title: string; action: string }[]
  onOpen: (id: string) => void
  studio: AgentHouseProps
  phases: Phase[]
  today?: Date
}
/** Where a project begins every morning: the building, what waits for you, who is at work, and where it all stands. */
export function ProjectHome({ name, place, massing, facts, needs, onOpen, studio, phases, today, className, ...props }: ProjectHomeProps) {
  const h2 = "font-heading text-xl font-semibold"
  return (
    <div data-slot="project-home" className={cn("wrap-anywhere @container min-w-0 bg-background text-sm text-foreground", className)} {...props}>
      <header className="dark grid overflow-hidden bg-background text-foreground @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="flex flex-col justify-between gap-10 p-6 @3xl:p-10">
          <div className="grid gap-3"><h1 className="font-heading text-[clamp(2.75rem,8cqw,5.5rem)] leading-[0.95] font-medium text-balance">{name}</h1>{place && <p className="text-base text-quiet">{place}</p>}</div>
          <dl className="grid grid-cols-2 gap-x-8 gap-y-4 @xl:grid-cols-[repeat(auto-fit,minmax(6rem,1fr))]">{facts.map((f) => <div key={f.label} className="grid gap-0.5 border-t border-input pt-2"><dt className="text-quiet">{f.label}</dt><dd className="font-heading text-xl font-semibold tabular-nums">{f.value}</dd></div>)}</dl>
        </div>
        <MassingModel massing={massing} label={`Model of ${name}`} cells={150} hour={15.5} className="self-center" />
      </header>
      <div className="grid gap-10 p-6 @3xl:p-10">
        <div className="grid gap-10 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
          <section className="grid content-start gap-4">
            <h2 className={h2}>{needs.length ? `${needs.length === 1 ? "One thing needs" : `${needs.length} things need`} you` : "Nothing needs you"}</h2>
            {needs.length > 0 && <ul role="list" className="grid gap-2">{needs.map((n) => (
              <AgentScope key={n.id} agent={n.agent} state={n.state} asChild>
                <li className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 border border-agent-line bg-agent-soft p-4"><AgentAvatar agent={n.agent} state={n.state ?? "waiting"} size={56} decorative /><p className="min-w-0"><span className="block text-quiet">{n.agent.name}</span><span className="text-base font-medium">{n.title}</span></p><Button variant="agent" className="col-start-2 justify-self-start" onClick={() => onOpen(n.id)}>{n.action} <ArrowRight className="rtl:rotate-180" /></Button></li>
              </AgentScope>
            ))}</ul>}
          </section>
          <section className="grid content-start gap-4"><h2 className={h2}>The studio now</h2><AgentHouse {...studio} /></section>
        </div>
        <section className="grid gap-4"><h2 className={h2}>Where it stands</h2><PhasePlan label={`${name}, phases`} phases={phases} today={today} /></section>
      </div>
    </div>
  )
}
