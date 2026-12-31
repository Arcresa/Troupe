"use client"

import * as React from "react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { ActivityGrid } from "@/components/troupe/activity-grid"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { Composer } from "@/components/troupe/composer"
import { DitherField } from "@/components/troupe/dither"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/troupe/tabs"
import { cn } from "@/lib/utils"

export interface AgentProfileProps extends Omit<React.ComponentProps<"div">, "onSubmit"> {
  agent: Agent
  state?: AgentState
  activity?: string
  /** Who it is, in its own words. */
  about: string
  facts: { label: string; value: string }[]
  /** Tasks finished on each day, oldest first. */
  days?: number[]
  today?: Date
  /** What there is to read about it: its work, what it knows, what it may do. */
  sections: { value: string; label: string; content: React.ReactNode }[]
  onAsk: (message: { text: string; files: File[] }) => void
  /** Buttons at the top, such as Pause and Edit. */
  actions?: React.ReactNode
}
/** An agent's own page. Its form fills the wall, and a question to it is never more than one box away. */
export function AgentProfile({ agent, state = "idle", activity, about, facts, days, today, sections, onAsk, actions, className, ...props }: AgentProfileProps) {
  return (
    <AgentScope agent={agent} state={state} data-slot="agent-profile" className={cn("wrap-anywhere @container min-w-0 bg-background text-sm text-foreground", className)} {...props}>
      <header className="dark relative grid overflow-hidden bg-background text-foreground @3xl:min-h-[34rem] @3xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <DitherField live from="end" strength={0.7} className="start-[54%] text-agent @max-3xl:hidden" />
        <DitherField live from="top" strength={0.6} className="bottom-auto h-[92cqw] text-agent @3xl:hidden" />
        <div className="relative order-last flex flex-col justify-between gap-8 p-6 @3xl:order-first @3xl:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3"><AgentStateLabel state={state} className="text-base">{activity}</AgentStateLabel>{actions && <div className="flex gap-2">{actions}</div>}</div>
          <div className="grid gap-4"><h1 className="font-heading text-[clamp(4rem,14cqw,9.5rem)] leading-[0.82] font-medium">{agent.name}</h1>{agent.role && <p className="text-xl">{agent.role}</p>}<p className="max-w-[46ch] text-base text-quiet">{about}</p></div>
          <Composer agentName={agent.name} onSubmit={onAsk} placeholder={`Ask ${agent.name} something`} className="max-w-xl" />
        </div>
        <div className="relative grid place-items-center p-6 @max-3xl:pb-0"><AgentAvatar agent={agent} state={state} size={460} frame="none" interactive className="block h-auto! w-full! max-w-[29rem]" /></div>
      </header>
      <dl className="grid grid-cols-2 border-b border-border @3xl:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">{facts.map((f) => <div key={f.label} className="grid gap-0.5 border-border px-6 py-5 @3xl:border-e @3xl:px-10"><dt className="text-quiet">{f.label}</dt><dd className="font-heading text-2xl font-semibold tabular-nums">{f.value}</dd></div>)}</dl>
      <div className="grid gap-10 p-6 @3xl:p-10">
        {days && <ActivityGrid label="Tasks finished" days={days} today={today} className="max-w-3xl" />}
        <Tabs defaultValue={sections[0]?.value} className="grid grid-cols-[minmax(0,1fr)] gap-6"><TabsList aria-label={`About ${agent.name}`}>{sections.map((s) => <TabsTrigger key={s.value} value={s.value}>{s.label}</TabsTrigger>)}</TabsList>{sections.map((s) => <TabsContent key={s.value} value={s.value} className="min-w-0">{s.content}</TabsContent>)}</Tabs>
      </div>
    </AgentScope>
  )
}
