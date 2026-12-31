import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { ScrollRegion } from "@/components/troupe/scroll-region"
import { cn } from "@/lib/utils"

export interface Phase {
  id: string
  title: string
  /** ISO dates. A phase that starts and ends on one day is drawn as a milestone. */
  start: string
  end: string
  /** From 0 to 1. */
  done?: number
  agent?: Agent
  note?: string
  /** Steps in from the phase it belongs to. */
  part?: boolean
}
export interface PhasePlanProps extends React.ComponentProps<"section"> {
  label: string
  phases: Phase[]
  /** Defaults to the reader's clock. */
  today?: Date
}
const DAY = 86_400_000
const at = (iso: string) => new Date(`${iso}T12:00:00`).getTime()
const show = (iso: string) => new Date(at(iso)).toLocaleDateString("en", { day: "numeric", month: "short" })
/** A project over time: what comes when, how far it is, and which agent carries it. Solid is done, dots are still to come. */
export function PhasePlan({ label, phases, today, className, ...props }: PhasePlanProps) {
  if (!phases.length) return <p className={cn("border-y border-border py-8 text-center text-sm text-quiet", className)}>No phases yet.</p>
  const first = new Date(Math.min(...phases.map((p) => at(p.start))))
  const from = new Date(first.getFullYear(), first.getMonth(), 1).getTime()
  const latest = new Date(Math.max(...phases.map((p) => at(p.end))))
  // A little room after the last day, so that a milestone there is not cut in half.
  const to = Math.max(new Date(latest.getFullYear(), latest.getMonth() + 1, 1).getTime(), latest.getTime() + (latest.getTime() - from) * 0.04)
  const x = (t: number) => ((t - from) / (to - from)) * 100
  const months: Date[] = []
  for (let d = new Date(from); d.getTime() < to; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) months.push(d)
  const now = (today ?? new Date()).getTime()
  return (
    <section aria-label={label} data-slot="phase-plan" className={cn("min-w-0 text-sm", className)} {...props}>
      <ScrollRegion label={label}>
        <div className="relative min-w-[44rem]">
          <div aria-hidden className="ms-52 flex border-b border-input text-[13px] text-quiet">{months.map((m) => <span key={+m} className="overflow-hidden border-s border-border px-2 py-1.5" style={{ width: `${Math.min(100, x(new Date(m.getFullYear(), m.getMonth() + 1, 1).getTime())) - x(+m)}%` }}>{100 - x(+m) > 7 && m.toLocaleDateString("en", { month: "short" })}</span>)}</div>
          <ol role="list" className="relative">
            {phases.map((p) => {
              const [a, b] = [x(at(p.start) - DAY / 2), x(at(p.end) + DAY / 2)]
              const stone = p.start === p.end
              const done = Math.max(0, Math.min(1, p.done ?? 0))
              return (
                <AgentScope key={p.id} agent={p.agent} asChild>
                  <li className="relative flex min-h-11 items-center border-b border-border">
                    <span className={cn("flex w-52 shrink-0 items-center gap-2 pe-3", p.part && "ps-5")}>
                      {p.agent && <AgentAvatar agent={p.agent} size={24} decorative />}
                      <span className="grid min-w-0"><span className={cn("truncate", !p.part && "font-medium")}>{p.title}</span><span className="sr-only">{stone ? show(p.start) : `${show(p.start)} to ${show(p.end)}`}{p.done !== undefined && `, ${Math.round(done * 100)}% done`}{p.agent && `, ${p.agent.name}`}{p.note && `. ${p.note}`}</span></span>
                    </span>
                    <span aria-hidden className="relative h-11 min-w-0 flex-1">
                      {months.map((m) => <span key={+m} className="absolute inset-y-0 w-px bg-border" style={{ insetInlineStart: `${x(+m)}%` }} />)}
                      {stone
                        ? <span className="absolute top-1/2 size-3.5 -translate-1/2 rotate-45 border-2 border-foreground bg-background rtl:translate-x-1/2" style={{ insetInlineStart: `${(a + b) / 2}%` }} />
                        : <span className={cn("absolute top-1/2 -translate-y-1/2", p.part ? "h-3" : "h-5")} style={{ insetInlineStart: `${a}%`, width: `${b - a}%` }}><span className="absolute inset-0 bg-agent-ink [mask:var(--tp-dots-1)]" /><span className="absolute inset-y-0 start-0 bg-agent-ink" style={{ width: `${done * 100}%` }} /></span>}
                      {p.note && <span className="absolute top-1/2 -translate-y-1/2 bg-background px-1.5 text-[13px] whitespace-nowrap text-quiet" style={b > 72 ? { insetInlineEnd: `${100 - a}%`, marginInlineEnd: 6 } : { insetInlineStart: `${b}%`, marginInlineStart: stone ? 10 : 6 }}>{p.note}</span>}
                    </span>
                  </li>
                </AgentScope>
              )
            })}
            {now >= from && now <= to && <span aria-hidden className="pointer-events-none absolute inset-y-0 end-0 start-52"><span className="absolute inset-y-0 w-px bg-ring" style={{ insetInlineStart: `${x(now)}%` }}><span className="absolute top-full -translate-x-1/2 pt-1 text-[13px] font-medium whitespace-nowrap text-foreground">Today</span></span></span>}
          </ol>
          <div aria-hidden className="h-7" />
        </div>
      </ScrollRegion>
    </section>
  )
}
