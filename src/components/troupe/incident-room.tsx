"use client"

import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Badge } from "@/components/troupe/badge"
import { Button } from "@/components/troupe/button"
import { type ChecklistStep, Checklist } from "@/components/troupe/checklist"
import { HoldButton } from "@/components/troupe/hold-button"
import { Metric } from "@/components/troupe/metric"
import { Textarea } from "@/components/troupe/textarea"
import { Timeline, type TimelineItem } from "@/components/troupe/timeline"
import { cn } from "@/lib/utils"

export interface IncidentRoomProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** What happened, said plainly: "14 letters went to the wrong list". */
  title: string
  agent: Agent
  /** Where it stands: "Stopped at 14:06, two minutes after it began". */
  standing: string
  /** It is over, or it still goes on. */
  over?: boolean
  /** How large it is. */
  facts: { label: string; value: string }[]
  /** Minute by minute. */
  events: TimelineItem[]
  /** What has to be done now. */
  steps: ChecklistStep[]
  /** Called when a step is done. */
  onStep: (id: string) => void
  /** Why it could happen, and what is different now. */
  cause?: React.ReactNode
  /** What people are told. */
  note: string
  /** Called while the letter is changed. */
  onNoteChange: (text: string) => void
  /** Sends the letter. */
  onSend: () => void
  /** To whom it goes: "14 people". */
  to: string
  /** Lets the agent work again. It has to be held. */
  onResume: () => void
  /** Until then the button is off, and this says why. */
  blocked?: string
}
/** When an agent got something wrong: how large it is, what to do now, what to tell people, and when it may work again. */
export function IncidentRoom({ title, agent, standing, over, facts, events, steps, onStep, cause, note, onNoteChange, onSend, to, onResume, blocked, className, ...props }: IncidentRoomProps) {
  const h2 = "font-heading text-xl font-semibold"
  const id = React.useId()
  return (
    <AgentScope agent={agent} state={over ? "idle" : "error"} asChild>
      <div data-slot="incident-room" className={cn("wrap-anywhere @container flex min-h-full min-w-0 flex-col bg-background text-sm text-foreground", className)} {...props}>
        <header className={cn("grid gap-7 border-b-4 px-5 py-7 @3xl:px-10 @3xl:py-10", over ? "border-success" : "border-destructive")}>
          <div className="flex flex-wrap items-center gap-3"><AgentAvatar agent={agent} state={over ? "idle" : "error"} size={44} decorative /><p className="flex-1 text-base">{agent.name} is on hold</p><Badge variant={over ? "success" : "destructive"}>{over ? "Over" : "Still open"}</Badge></div>
          <div className="grid gap-3"><h1 className="max-w-[20ch] font-heading text-[clamp(2.25rem,6.5cqw,4.5rem)] leading-[0.98] font-medium text-balance">{title}</h1><p className="text-base text-quiet">{standing}</p></div>
          <div className="grid grid-cols-2 gap-6 @2xl:grid-cols-4">{facts.map((f) => <Metric key={f.label} {...f} />)}</div>
        </header>
        <div className="grid gap-10 p-5 @3xl:p-10 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <section className="grid content-start gap-5"><h2 className={h2}>What happened</h2><Timeline label="What happened" items={events} />{cause && <div className="grid gap-2 border-t border-border pt-5"><h3 className="font-medium">Why it could happen</h3><div className="text-pretty">{cause}</div></div>}</section>
          <div className="grid content-start gap-8">
            <Checklist title="What to do now" steps={steps} onAction={onStep} />
            <section className="grid gap-3"><h2 className={h2} id={`${id}-n`}>What people are told</h2><Textarea aria-labelledby={`${id}-n`} rows={6} value={note} onChange={(e) => onNoteChange(e.target.value)} /><Button className="justify-self-start" disabled={!note.trim()} onClick={onSend}>Send to {to}</Button></section>
            <section className="grid gap-3 border-t border-border pt-6"><h2 className={h2}>Let {agent.name} work again</h2><p className="text-quiet">{blocked ?? "Everything above is done."}</p><HoldButton onHold={onResume} disabled={!!blocked} className="justify-self-start">Hold to start it</HoldButton></section>
          </div>
        </div>
      </div>
    </AgentScope>
  )
}
