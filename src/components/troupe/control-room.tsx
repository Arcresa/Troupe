"use client"

import * as React from "react"
import { ArrowUp, OctagonX, Pause, Play, Square } from "lucide-react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { Arrivals } from "@/components/troupe/arrivals"
import type { Autonomy } from "@/components/troupe/autonomy-picker"
import { AutonomySelect } from "@/components/troupe/autonomy-select"
import { Button, focusRing } from "@/components/troupe/button"
import { HoldButton } from "@/components/troupe/hold-button"
import { IconButton } from "@/components/troupe/icon-button"
import { InputGroup, InputGroupInput } from "@/components/troupe/input-group"
import { Progress } from "@/components/troupe/progress"
import { StateMark } from "@/components/troupe/state-mark"
import { cn } from "@/lib/utils"

export interface ControlledAgent {
  agent: Agent
  state: AgentState
  /** What it was asked to do. */
  task: string
  /** What it does this minute. */
  activity?: string
  /** From 0 to 100. */
  progress?: number
  elapsed?: string
  /** How freely it works. */
  autonomy: Autonomy
  /** Its steps, the newest last. */
  steps: { id: string; title: string; state: AgentState; when?: string }[]
  /** Spent on this task, and the most it may spend. */
  spent: number
  limit: number
  paused?: boolean
}
export interface ControlRoomProps extends Omit<React.ComponentProps<"div">, "title"> {
  title?: string
  agents: ControlledAgent[]
  /** The agent that is looked at closely. */
  value: string
  onValueChange: (id: string) => void
  /** Called when one agent is paused or let go on. */
  onPauseChange: (id: string, paused: boolean) => void
  onStop: (id: string) => void
  /** Stops everybody. It has to be held, so that nobody does it by accident. */
  onStopAll: () => void
  /** A word on the way, without stopping the work. */
  onSteer: (id: string, text: string) => void
  /** Called when an agent gets more or less freedom. */
  onAutonomyChange: (id: string, value: Autonomy) => void
  /** What happened, the newest first. */
  log: { id: string; time: string; name: string; text: string }[]
  money?: (n: number) => string
}
const BUSY: AgentState[] = ["working", "thinking", "speaking", "listening"]
/** Every agent at work, one of them close by: slow it down, tell it something, or stop them all. */
export function ControlRoom({ title = "Control room", agents, value, onValueChange, onPauseChange, onStop, onStopAll, onSteer, onAutonomyChange, log, money = (n) => `$${n.toFixed(2)}`, className, ...props }: ControlRoomProps) {
  const [word, setWord] = React.useState("")
  const at = agents.find((a) => a.agent.id === value) ?? agents[0]
  const busy = agents.filter((a) => BUSY.includes(a.state) && !a.paused).length
  const need = agents.filter((a) => a.state === "waiting" || a.state === "error").length
  const say = () => { const t = word.trim(); if (t) (onSteer(at.agent.id, t), setWord("")) }
  return (
    <div data-slot="control-room" className={cn("wrap-anywhere @container flex min-h-full min-w-0 flex-col bg-background text-sm text-foreground", className)} {...props}>
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-border px-5 py-6 @5xl:px-8">
        <div className="grid gap-1.5"><h1 className="font-heading text-4xl font-medium @3xl:text-5xl">{title}</h1><p className="text-base text-quiet">{busy} at work{need > 0 && <>, <span className="font-medium text-foreground">{need} {need === 1 ? "needs" : "need"} you</span></>}</p></div>
        <HoldButton onHold={onStopAll}><OctagonX /> Hold to stop everyone</HoldButton>
      </header>
      <div className="grid flex-1 @3xl:grid-cols-[minmax(0,1fr)_19.5rem] @5xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0">
          <ul role="list" aria-label="Agents">
            {agents.map((a) => {
              const on = a.agent.id === at.agent.id
              const state = a.paused ? "idle" : a.state
              return (
                <AgentScope key={a.agent.id} agent={a.agent} state={state} asChild>
                  <li className={cn("relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b border-border px-5 py-4 transition-colors hover:bg-accent/60 @5xl:px-8", on && "bg-agent-soft hover:bg-agent-soft")}>
                    {on && <span aria-hidden className="absolute inset-y-0 start-0 w-[3px] bg-agent" />}
                    <AgentAvatar agent={a.agent} state={state} size={48} decorative />
                    <div className="grid min-w-0 gap-1 @5xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] @5xl:items-center @5xl:gap-6 @2xl:@max-3xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] @2xl:@max-3xl:gap-6">
                      <div className="min-w-0"><h2><Button variant="bare" aria-current={on || undefined} onClick={() => onValueChange(a.agent.id)} className={cn("text-start font-semibold after:absolute after:inset-0", focusRing)}>{a.agent.name}</Button></h2><p className="line-clamp-2 text-quiet">{a.task}</p></div>
                      <div className="grid min-w-0 gap-1.5"><AgentStateLabel state={state}>{a.paused ? "Paused" : a.activity}</AgentStateLabel>{a.progress !== undefined && <Progress label={`${a.agent.name}'s progress`} value={a.progress} className="h-1" />}</div>
                    </div>
                    <div className="relative flex items-center gap-3"><span className="text-end text-quiet tabular-nums @max-xl:hidden @3xl:@max-5xl:hidden">{a.elapsed}<br />{money(a.spent)}</span><IconButton label={a.paused ? `Let ${a.agent.name} go on` : `Pause ${a.agent.name}`} onClick={() => onPauseChange(a.agent.id, !a.paused)}>{a.paused ? <Play /> : <Pause />}</IconButton></div>
                  </li>
                </AgentScope>
              )
            })}
          </ul>
          <section aria-label="Just now" className="px-5 py-6 @5xl:px-8">
            <h2 className="pb-2 font-medium">Just now</h2>
            <ul role="list"><Arrivals>{log.map((l) => <li key={l.id} className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-3 py-1.5"><time className="text-quiet tabular-nums">{l.time}</time><p><span className="font-medium">{l.name}</span> {l.text}</p></li>)}</Arrivals></ul>
          </section>
        </div>
        <AgentScope agent={at.agent} state={at.state} asChild>
          <section aria-label={at.agent.name} className="grid content-start gap-6 border-border p-5 @max-3xl:row-start-1 @max-3xl:border-b @3xl:border-s @3xl:p-6 @5xl:p-8">
            <div className="flex items-center gap-4"><AgentAvatar agent={at.agent} state={at.paused ? "idle" : at.state} size={104} decorative /><div className="grid min-w-0 gap-1"><h2 className="font-heading text-2xl font-semibold">{at.agent.name}</h2><p className="text-quiet">{at.agent.role}</p></div></div>
            <ol className="grid gap-2.5">{at.steps.map((s) => <li key={s.id} className="flex gap-2.5"><StateMark state={s.state} className="mt-0.5" /><span className={cn("min-w-0 flex-1", s.state === "done" && "text-quiet")}>{s.title}</span>{s.when && <span className="text-quiet tabular-nums">{s.when}</span>}</li>)}</ol>
            <form onSubmit={(e) => (e.preventDefault(), say())}><InputGroup className="pe-1"><InputGroupInput aria-label={`Tell ${at.agent.name} something`} placeholder="Tell it something" value={word} onChange={(e) => setWord(e.target.value)} /><IconButton label="Tell it" type="submit" variant="agent" disabled={!word.trim()}><ArrowUp /></IconButton></InputGroup><p className="pt-1.5 text-[13px] text-quiet">It hears you without stopping.</p></form>
            <div className="grid gap-4 border-t border-border pt-5">
              <div className="flex items-center justify-between gap-3"><span className="text-quiet">Freedom</span><AutonomySelect value={at.autonomy} onValueChange={(v) => onAutonomyChange(at.agent.id, v)} /></div>
              <div className="grid gap-2"><div className="flex justify-between gap-3"><span className="text-quiet">Spent on this</span><span className="tabular-nums">{money(at.spent)} of {money(at.limit)}</span></div><Progress label="Spent on this" value={Math.min(100, (at.spent / at.limit) * 100)} /></div>
            </div>
            <div className="flex gap-2"><Button variant="outline" className="flex-1" onClick={() => onPauseChange(at.agent.id, !at.paused)}>{at.paused ? <><Play /> Go on</> : <><Pause /> Pause</>}</Button><Button variant="outline" className="flex-1" onClick={() => onStop(at.agent.id)}><Square /> Stop</Button></div>
          </section>
        </AgentScope>
      </div>
    </div>
  )
}
