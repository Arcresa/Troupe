"use client"

import * as React from "react"
import { RadioGroup as R } from "radix-ui"
import { type Agent, AGENT_STATE_INFO, type AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { DitherField } from "@/components/troupe/dither"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { StateMark } from "@/components/troupe/state-mark"
import { cn } from "@/lib/utils"

export interface HouseRoom {
  id: string
  /** What the room is for: "Model room". */
  name: string
  /** Who works here. An empty room stays dark. */
  agent?: Agent
  state?: AgentState
  activity?: string
  /** How wide the room is next to its neighbours, 1 being normal. */
  width?: number
}
export interface AgentHouseProps extends Omit<React.ComponentProps<"section">, "onSelect"> {
  /** Names the building: "Halden studio". */
  label: string
  /** From the roof down. */
  floors: { id: string; name: string; rooms: HouseRoom[] }[]
  /** The room people are looking into. */
  value?: string | null
  onValueChange?: (id: string) => void
}
const LIT: AgentState[] = ["listening", "thinking", "working", "speaking", "waiting"]

/**
 * A studio in section: every agent has a room, and the light is on where someone works.
 * One look tells who is busy, who needs you and who has gone home.
 */
export function AgentHouse({ label, floors, value, onValueChange, className, ...props }: AgentHouseProps) {
  const rooms = floors.flatMap((f) => f.rooms)
  const busy = rooms.filter((r) => r.agent && LIT.includes(r.state ?? "idle")).length
  return (
    <section aria-label={label} data-slot="agent-house" className={cn("wrap-anywhere @container min-w-0 text-sm", className)} {...props}>
      <p className="sr-only">{busy} of {rooms.filter((r) => r.agent).length} agents at work.</p>
      <R.Root aria-label={`Rooms of ${label}`} value={value ?? ""} onValueChange={onValueChange} disabled={!onValueChange} className="relative">
        <div aria-hidden className="mx-[12%] h-5 border-x-[6px] border-t-[6px] border-foreground" />
        {floors.map((f) => (
          <div key={f.id} role="presentation" className="flex flex-wrap gap-x-[6px] border-x-[8px] border-t-[8px] border-foreground bg-foreground">
            {f.rooms.map((r) => {
              const state = r.state ?? "idle"
              const lit = !!r.agent && LIT.includes(state)
              const words = r.agent ? `${r.name}: ${r.agent.name}, ${r.activity ?? AGENT_STATE_INFO[state].label}` : `${r.name}: empty`
              const inside = (
                <>
                  <span className="relative z-1 flex w-full items-start justify-between gap-2 p-2.5">
                    <span className={cn("min-w-0 px-1 text-[13px]", lit ? "bg-agent-soft text-foreground" : "text-quiet")}>{r.name}{r.agent && <span className="block font-semibold text-foreground @2xl:hidden">{r.agent.name}</span>}</span>
                    {r.agent && <StateMark state={state} size={14} className={cn("shrink-0", state !== "waiting" && "@2xl:hidden", state === "waiting" && "tp-blink motion-reduce:animate-none")} />}
                  </span>
                  <span aria-hidden className="relative z-1 mt-auto flex w-full items-end gap-2.5 px-2.5">
                    {r.agent ? <AgentAvatar agent={r.agent} state={state} size={76} frame="none" decorative className="-mb-1.5 shrink-0" /> : <span className="h-[76px]" />}
                    {r.agent && <span className="hidden min-w-0 pb-2.5 @2xl:grid"><span className="truncate font-semibold">{r.agent.name}</span><AgentStateLabel state={state} className="max-w-full">{r.activity}</AgentStateLabel></span>}
                  </span>
                  {/* Lamp light: dots that thin out towards the floor. */}
                  {lit && <DitherField from="top" strength={0.62} className="text-agent-line" />}
                </>
              )
              const look = cn("tp-room relative flex min-h-36 min-w-36 flex-col overflow-hidden text-start outline-none", lit ? "bg-agent-soft" : "bg-background")
              return (
                <AgentScope key={r.id} agent={r.agent} state={state} asChild>
                  <div className={cn("flex min-w-36", !r.agent && "@max-2xl:hidden")} style={{ flex: `${(r.width ?? 1) * 10} 1 0` }}>
                    {onValueChange ? (
                      <R.Item value={r.id} aria-label={words} className={cn(look, "w-full transition-colors duration-200 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring data-[state=checked]:shadow-[inset_0_0_0_3px_var(--agent-ink)]")}>{inside}</R.Item>
                    ) : <div role="img" aria-label={words} className={cn(look, "w-full")}>{inside}</div>}
                  </div>
                </AgentScope>
              )
            })}
          </div>
        ))}
        <div aria-hidden className="-mx-3 h-3 border-t-[8px] border-foreground"><div className="h-3 bg-input [mask:var(--tp-dots-2)]" /></div>
      </R.Root>
    </section>
  )
}
