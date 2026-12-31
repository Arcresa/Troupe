"use client"

import * as React from "react"
import { Camera, Mic, Square } from "lucide-react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Arrivals, useArrival } from "@/components/troupe/arrivals"
import { Button } from "@/components/troupe/button"
import { VoiceLevels } from "@/components/troupe/voice-levels"
import { cn } from "@/lib/utils"

export interface SiteNote { id: string; text: string; /** Where it is, as the agent worked it out: "Stair 2, first floor". */ place?: string; /** Where that is on the plan, in percent. */ at?: [x: number, y: number]; time: string }
export interface SiteWalkProps extends Omit<React.ComponentProps<"div">, "title"> {
  agent: Agent
  state?: AgentState
  title: string
  /** The plan people walk on. Give it its own text alternative. */
  plan: React.ReactNode
  notes: SiteNote[]
  recording: boolean
  onRecordingChange: (recording: boolean) => void
  /** Loudness lately, from 0 to 1. */
  levels: number[]
  /** What is being said, as it is understood. */
  hearing?: string
  onPhoto?: () => void
}
const Note = ({ children }: { children: React.ReactNode }) => <li className={cn("grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3 border-b border-border px-4 py-3", useArrival())}>{children}</li>
/** For one hand and a helmet: talk while you walk, and the agent writes it down where it belongs on the plan. */
export function SiteWalk({ agent, state, title, plan, notes, recording, onRecordingChange, levels, hearing, onPhoto, className, ...props }: SiteWalkProps) {
  return (
    <AgentScope agent={agent} state={state ?? (recording ? "listening" : "idle")} data-slot="site-walk" className={cn("wrap-anywhere mx-auto flex min-h-[inherit] w-full max-w-md min-w-0 flex-col bg-background text-sm text-foreground", className)} {...props}>
      <header className="flex items-center gap-3 px-4 py-3"><AgentAvatar agent={agent} state={state ?? (recording ? "listening" : "idle")} size={40} decorative /><div className="grid min-w-0"><h1 className="truncate font-heading text-lg font-semibold">{title}</h1><p className="text-quiet">{agent.name} writes it down</p></div></header>
      <div className="relative border-y border-border bg-white">{plan}{notes.map((n, i) => n.at && <span key={n.id} aria-hidden className="tp-land absolute grid size-6 -translate-1/2 place-items-center bg-agent-solid text-[13px] font-semibold text-agent-on-solid" style={{ left: `${n.at[0]}%`, top: `${n.at[1]}%` }}>{i + 1}</span>)}</div>
      <ol role="list" aria-label="Notes" className="grid flex-1 content-start"><Arrivals>{notes.map((n, i) => <Note key={n.id}><span aria-hidden className="grid size-6 place-items-center bg-agent-soft text-[13px] font-semibold text-agent-ink">{i + 1}</span><div className="grid gap-0.5"><p className="text-base">{n.text}</p><p className="text-quiet">{[n.place, n.time].filter(Boolean).join(", ")}</p></div></Note>)}</Arrivals>{!notes.length && <li className="px-4 py-8 text-center text-quiet">Press the button and say what you see.</li>}</ol>
      <div className="dark sticky bottom-0 grid gap-4 bg-background px-4 pt-4 pb-6 text-foreground">
        {recording && <div className="grid gap-2"><VoiceLevels levels={levels} className="h-10 w-full" /><p className="min-h-10 text-center text-base">{hearing ?? "Listening…"}</p></div>}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center">
          {onPhoto ? <Button variant="outline" size="lg" className="justify-self-start px-4" onClick={onPhoto}><Camera /> Photo</Button> : <span />}
          <Button variant="agent" aria-pressed={recording} aria-label={recording ? "Stop" : "Talk"} onClick={() => onRecordingChange(!recording)} className="size-20 [&_svg]:size-8!">{recording ? <Square /> : <Mic />}</Button><span />
        </div>
      </div>
    </AgentScope>
  )
}
