"use client"

import * as React from "react"
import { Check, X } from "lucide-react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { DitherField } from "@/components/troupe/dither"
import { type Mentionable, MentionInput } from "@/components/troupe/mention-input"
import { Presence, type PresentPerson } from "@/components/troupe/presence"
import { StateMark } from "@/components/troupe/state-mark"
import { cn } from "@/lib/utils"

export interface CritSeat {
  agent: Agent
  state?: AgentState
  /** What it thinks, in a sentence or two. */
  says: string
  verdict?: "for" | "against" | "unsure"
  /** Where on the drawing it points, in percent, and what at. */
  points?: { at: [x: number, y: number]; to: string }
}
export interface CritRoomProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** What is on the wall: "Courtyard, ground floor". */
  title: string
  /** The drawing or model everyone looks at. Give it its own text alternative. */
  children: React.ReactNode
  seats: CritSeat[]
  onAsk: (message: { text: string; mentions: string[] }) => void
}
const VERDICT = { for: ["In favour", Check], against: ["Against", X], unsure: ["Undecided", null] } as const
/** A design review with agents round the wall. Each says what it thinks from its own point of view, and you hear all of them before you decide. */
export function CritRoom({ title, children, seats, onAsk, className, ...props }: CritRoomProps) {
  const [on, setOn] = React.useState<string | null>(null)
  const people: PresentPerson[] = seats.filter((s) => s.points && (!on || on === s.agent.id)).map((s) => ({ id: s.agent.id, name: s.agent.name, agent: s.agent, at: s.points!.at, doing: s.points!.to }))
  const count = (v: string) => seats.filter((s) => s.verdict === v).length
  const callable: Mentionable[] = seats.map((s) => ({ id: s.agent.id, name: s.agent.name, role: s.agent.role, agent: s.agent }))
  return (
    <div data-slot="crit-room" className={cn("dark wrap-anywhere @container flex min-w-0 flex-col bg-background text-sm text-foreground", className)} {...props}>
      <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-6 pt-6 pb-4 @3xl:px-10"><h1 className="font-heading text-2xl font-semibold">{title}</h1><p className="text-quiet">{count("for")} in favour, {count("against")} against, {seats.length - count("for") - count("against")} undecided</p></header>
      <div className="relative flex-1 px-6 pt-4 pb-14 @3xl:px-10">
        <DitherField from="corners" strength={0.4} className="text-input" />
        <Presence people={people} className="mx-auto max-w-3xl bg-white p-3 shadow-float">{children}<span aria-hidden className="absolute top-1.5 left-1/2 size-2.5 bg-ring" /></Presence>
      </div>
      <ul role="list" aria-label="Round the wall" className="grid border-t-[6px] border-foreground @xl:grid-cols-2 @4xl:auto-cols-fr @4xl:grid-flow-col">
        {seats.map((s) => {
          const [word, Icon] = s.verdict ? VERDICT[s.verdict] : ["", null]
          return (
            <AgentScope key={s.agent.id} agent={s.agent} state={s.state} asChild>
              <li onPointerEnter={() => setOn(s.agent.id)} onPointerLeave={() => setOn(null)} className="relative grid grid-cols-[6rem_minmax(0,1fr)] gap-x-4 border-border bg-card px-5 pb-6 transition-colors duration-200 hover:bg-agent-soft @4xl:grid-cols-1 @4xl:border-e">
                {/* The forms stand on the edge of the stage. */}
                <AgentAvatar agent={s.agent} state={s.state} size={120} frame="none" decorative className="-mt-11 h-auto! w-24! @4xl:w-30!" />
                <div className="grid content-start gap-1.5 @max-4xl:pt-4"><p className="flex flex-wrap items-center justify-between gap-2"><span className="font-heading text-lg font-semibold">{s.agent.name}</span>{word && <span className={cn("inline-flex items-center gap-1 font-medium", s.verdict === "for" ? "text-success" : s.verdict === "against" ? "text-alarm" : "text-warning")}>{Icon ? <Icon aria-hidden className="size-4" /> : <StateMark state="waiting" size={14} />}{word}</span>}</p><p>{s.says}</p>{s.points && <p className="text-[13px] text-agent-ink">Points at: {s.points.to.toLowerCase()}</p>}</div>
              </li>
            </AgentScope>
          )
        })}
      </ul>
      <div className="border-t border-border bg-background px-6 py-5 @3xl:px-10"><MentionInput label="Ask the room" people={callable} onSubmit={onAsk} placeholder="Ask everyone, or type @ to ask one of them" submitLabel="Ask" className="mx-auto max-w-3xl" /></div>
    </div>
  )
}
