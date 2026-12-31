"use client"

import * as React from "react"
import { RadioGroup as R } from "radix-ui"
import type { Agent } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { SunMoon } from "@/components/troupe/theme-toggle"
import { StateMark } from "@/components/troupe/state-mark"
import { cn } from "@/lib/utils"

export interface NightRun {
  id: string
  agentId: string
  /** Hours on the clock, such as 22.5 for half past ten in the evening. After midnight go on counting: 25 is one o'clock. */
  from: number
  to: number
  title: string
  /** What came out of it, or what it waits for. */
  result?: string
  outcome: "done" | "waiting" | "failed" | "working"
}
export interface NightShiftProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** Names the drawing: "The night of 29 December". */
  label: string
  agents: Agent[]
  runs: NightRun[]
  /** The first and the last hour drawn. */
  from?: number
  to?: number
  value: string | null
  onValueChange: (id: string) => void
}
const STATE = { done: "done", waiting: "waiting", failed: "error", working: "working" } as const
const WORDS = { done: "done", waiting: "waits for you", failed: "stopped by a problem", working: "still going" }
const clock = (h: number) => `${String(Math.floor(h) % 24).padStart(2, "0")}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`

/**
 * What agents did while everyone slept, drawn as a building at night: a storey for each agent,
 * a window for each half hour, and light where someone worked. Choose a lit window to see what went on.
 */
export function NightShift({ label, agents, runs, from = 20, to = 32, value, onValueChange, className, ...props }: NightShiftProps) {
  const slots = Math.max(1, Math.round((to - from) * 2))
  const now = runs.find((r) => r.id === value)
  const who = now && agents.find((a) => a.id === now.agentId)
  const place = (h: number) => Math.min(slots, Math.max(0, (h - from) * 2))
  const spoken = (r: NightRun) => `${agents.find((a) => a.id === r.agentId)?.name}, ${clock(r.from)} to ${clock(r.to)}: ${r.title}, ${WORDS[r.outcome]}`
  return (
    <section aria-label={label} data-slot="night-shift" className={cn("dark wrap-anywhere @container min-w-0 overflow-hidden bg-background text-sm text-foreground", className)} {...props}>
      <div className="overflow-x-auto px-4 pt-16 sm:px-8">
        <R.Root aria-label={label} value={value ?? ""} onValueChange={onValueChange} className="relative mx-auto min-w-[40rem] max-w-6xl">
          {/* The moon, and a roof with something on it. */}
          <span aria-hidden className="absolute -top-11 end-[8%]"><SunMoon dark size={44} /></span>
          <span aria-hidden className="ms-[26%] flex items-end gap-6"><span className="h-6 w-24 bg-input/60" /><span className="h-10 w-px bg-input" /></span>
          <div className="border-x border-t border-input/70 bg-card">
            {agents.map((a) => (
              <AgentScope key={a.id} agent={a} asChild>
                <div role="presentation" className="grid grid-cols-[7.5rem_minmax(0,1fr)] border-b border-input/50">
                  <span className="flex items-center gap-2 border-e border-input/50 px-2.5"><AgentAvatar agent={a} size={32} decorative /><span className="truncate font-medium">{a.name}</span></span>
                  <span className="relative block h-16">
                    <span aria-hidden className="absolute inset-0 grid items-center" style={{ gridTemplateColumns: `repeat(${slots},minmax(0,1fr))` }}>{Array.from({ length: slots }, (_, i) => <span key={i} className="mx-[14%] h-8 border border-input/40 bg-background" />)}</span>
                    {runs.filter((r) => r.agentId === a.id).map((r) => {
                      const [s, e] = [place(r.from), Math.max(place(r.from) + 0.5, place(r.to))]
                      return (
                        <R.Item key={r.id} value={r.id} aria-label={spoken(r)} className="group/run absolute inset-y-1.5 outline-none focus-visible:outline-2 focus-visible:outline-ring" style={{ insetInlineStart: `${(s / slots) * 100}%`, width: `${((e - s) / slots) * 100}%` }}>
                          <span aria-hidden className="grid h-full items-center" style={{ gridTemplateColumns: `repeat(${Math.max(1, Math.round(e - s))},minmax(0,1fr))` }}>
                            {Array.from({ length: Math.max(1, Math.round(e - s)) }, (_, i, all = Math.max(1, Math.round(e - s))) => (
                              <span key={i} className={cn("mx-[14%] grid h-8 place-items-center transition-[background-color,scale] duration-150 group-hover/run:scale-110 group-data-[state=checked]/run:outline group-data-[state=checked]/run:outline-offset-2 group-data-[state=checked]/run:outline-foreground motion-reduce:group-hover/run:scale-100", r.outcome === "failed" && i === all - 1 ? "bg-destructive" : r.outcome === "waiting" && i === all - 1 ? "tp-blink bg-warning" : "bg-agent-ink", r.outcome === "working" && i === all - 1 && "tp-blink", "forced-colors:bg-[Highlight]")}>
                                {i === all - 1 && r.outcome !== "done" && r.outcome !== "working" && <span className={cn("text-xs font-bold", r.outcome === "failed" ? "text-destructive-foreground" : "text-background")}>{r.outcome === "failed" ? "×" : "?"}</span>}
                              </span>
                            ))}
                          </span>
                        </R.Item>
                      )
                    })}
                  </span>
                </div>
              </AgentScope>
            ))}
          </div>
          <div aria-hidden className="relative ms-[7.5rem] h-7 text-[13px] text-quiet">{Array.from({ length: Math.floor(slots / 4) + 1 }, (_, i) => <span key={i} className={cn("absolute top-1.5 tabular-nums", i > 0 && "-translate-x-1/2 rtl:translate-x-1/2")} style={{ insetInlineStart: `${((i * 4) / slots) * 100}%` }}>{i * 4 < slots ? clock(from + i * 2) : ""}</span>)}</div>
        </R.Root>
      </div>
      <div role="status" className="min-h-24 border-t border-border px-4 py-4 sm:px-8">
        {now && who ? (
          <AgentScope agent={who} state={STATE[now.outcome]} className="mx-auto flex max-w-6xl flex-wrap items-start gap-x-4 gap-y-2">
            <AgentAvatar agent={who} state={STATE[now.outcome]} size={56} decorative />
            <div className="grid min-w-0 flex-[1_1_18rem] gap-1"><p className="font-heading text-lg font-semibold">{now.title}</p><p className="text-quiet"><span className="tabular-nums">{clock(now.from)} to {clock(now.to)}</span>, {who.name}</p>{now.result && <p className="flex items-start gap-2"><StateMark state={STATE[now.outcome]} className="mt-0.5 shrink-0" /><span>{now.result}<span className="sr-only">. {WORDS[now.outcome]}</span></span></p>}</div>
          </AgentScope>
        ) : <p className="mx-auto max-w-6xl text-quiet">Choose a lit window to see what went on there.</p>}
      </div>
    </section>
  )
}
