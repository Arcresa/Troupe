"use client"

import * as React from "react"
import { Circle, Keyboard, ListChecks, MousePointer2, Square } from "lucide-react"
import type { Agent } from "@/lib/troupe/agent"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Button } from "@/components/troupe/button"
import { Field } from "@/components/troupe/field"
import { Input } from "@/components/troupe/input"
import { Label } from "@/components/troupe/label"
import { Switch } from "@/components/troupe/switch"
import { cn } from "@/lib/utils"

const ICON = { press: MousePointer2, type: Keyboard, choose: ListChecks }
export interface TaughtStep {
  id: string
  how: keyof typeof ICON
  /** What was done, in words: "Chose the scale". */
  title: string
  /** What was typed or chosen: "1:100". */
  value?: string
  /** It is different every time, so the agent asks. */
  asks?: boolean
}
export interface TeachRecorderProps extends Omit<React.ComponentProps<"section">, "title"> {
  agent: Agent
  /** Nothing yet, watching, looking it over, or learned. */
  stage: "ready" | "watching" | "review" | "learned"
  steps: TaughtStep[]
  /** Begins to watch, or begins again. */
  onStart: () => void
  onStop: () => void
  /** Says whether a value is asked for each time. */
  onAsksChange: (id: string, asks: boolean) => void
  /** What the new skill is called. */
  name: string
  /** Called while the name is written. */
  onNameChange: (name: string) => void
  /** Makes a skill of it. */
  onSave: () => void
  /** The place where the work is done once. */
  children: React.ReactNode
}
/** Teach an agent by doing it once. It watches, writes down what it saw, and asks which parts change every time. */
export function TeachRecorder({ agent, stage, steps, onStart, onStop, onAsksChange, name, onNameChange, onSave, children, className, ...props }: TeachRecorderProps) {
  useAnnounce()
  const id = React.useId()
  const watching = stage === "watching"
  const asked = steps.filter((s) => s.asks).length
  const last = steps.at(-1)
  React.useEffect(() => { if (watching && last) announce(`${last.title}${last.value ? `, ${last.value}` : ""}`) }, [last, watching])
  const TITLE = { ready: `Show ${agent.name} how it is done`, watching: `${agent.name} is watching`, review: "Is this right?", learned: `${agent.name} can do this now` }
  return (
    <AgentScope agent={agent} state={watching ? "listening" : stage === "learned" ? "done" : "idle"} asChild>
      <section aria-labelledby={id} data-slot="teach-recorder" className={cn("wrap-anywhere @container min-w-0 text-sm", className)} {...props}>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 @3xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] @3xl:gap-12">
          <div className={cn("relative min-w-0 self-start border bg-card", watching ? "tp-live border-transparent" : "border-border")}><div inert={!watching} className={cn("transition-opacity", !watching && "opacity-60")}>{children}</div></div>
          <div className="grid content-start gap-6">
            <div className="flex items-center gap-4"><AgentAvatar agent={agent} state={watching ? "listening" : stage === "learned" ? "done" : "idle"} size={64} decorative className="shrink-0" /><h2 id={id} className="font-heading text-2xl leading-tight font-semibold text-balance"><span role="status">{TITLE[stage]}</span></h2></div>
            {stage === "ready" && <><p className="max-w-[44ch] text-quiet text-pretty">Do it once, as you always do. Only what happens inside the frame is written down.</p><Button variant="agent" className="justify-self-start" onClick={onStart}><Circle className="fill-current" /> Start</Button></>}
            {steps.length > 0 && (
              <ol className="grid border-t border-border">
                {steps.map((s, i) => {
                  const Icon = ICON[s.how]
                  return (
                    <li key={s.id} className={cn("grid min-h-12 grid-cols-[1.25rem_minmax(0,1fr)_auto] items-center gap-x-3 border-b border-border py-2", watching && i === steps.length - 1 && "tp-word")}>
                      <Icon aria-hidden className="size-4 text-quiet" />
                      <span>{s.title}{s.value && <span className={cn("ms-2 inline-block px-1.5 font-medium", s.asks ? "border border-dashed border-agent-ink text-agent-ink" : "bg-muted")}>{s.asks ? "asks you" : s.value}</span>}</span>
                      {stage === "review" && s.value && <Label className="flex items-center gap-2 text-[13px] text-quiet">Ask me<span className="sr-only"> each time: {s.title}</span><Switch checked={!!s.asks} onCheckedChange={(on) => onAsksChange(s.id, on)} /></Label>}
                    </li>
                  )
                })}
              </ol>
            )}
            {watching && <><p className="text-quiet">{steps.length ? "Go on, or stop when you are done." : "Go ahead. Every step appears here."}</p><Button variant="outline" className="justify-self-start" onClick={onStop} aria-disabled={!steps.length || undefined}><Square className="fill-current" /> That was all</Button></>}
            {stage === "review" && <form className="grid gap-4" onSubmit={(e) => (e.preventDefault(), name.trim() && onSave())}><Field label="What is it called?">{(c) => <Input {...c} value={name} onChange={(e) => onNameChange(e.target.value)} />}</Field><div className="flex flex-wrap items-center gap-2"><Button type="submit" variant="agent" disabled={!name.trim()}>Teach it</Button><Button variant="ghost" onClick={onStart}>Show it again</Button></div></form>}
            {stage === "learned" && <><p className="max-w-[44ch] text-pretty">“{name}”, {steps.length} steps. {asked ? `It asks you ${asked} ${asked === 1 ? "thing" : "things"} each time, then does the rest.` : "It does all of it by itself."}</p><Button variant="outline" className="justify-self-start" onClick={onStart}>Teach it something else</Button></>}
          </div>
        </div>
      </section>
    </AgentScope>
  )
}
