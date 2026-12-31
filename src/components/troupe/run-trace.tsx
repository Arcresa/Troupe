"use client"

import * as React from "react"
import type { AgentState } from "@/lib/troupe/agent"
import { StateMark } from "@/components/troupe/state-mark"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { cn } from "@/lib/utils"

export interface TraceSpan {
  id: string
  /** Who or what did it. */
  title: string
  kind?: "model" | "tool" | "person" | "agent"
  /** Milliseconds after the run began. */
  start: number
  /** Leave it out while it is still going. */
  end?: number
  /** The step this one belongs to. */
  parent?: string
  state?: AgentState
  /** Short facts such as "1,240 tokens" or "$0.02". */
  facts?: string[]
  /** Shown when the row is opened. */
  details?: React.ReactNode
}
export interface RunTraceProps extends Omit<React.ComponentProps<"section">, "children"> {
  label?: string
  spans: TraceSpan[]
  /** Where "now" is, in milliseconds, while the run goes on. */
  now?: number
}
export const duration = (ms: number) => (ms < 1000 ? `${Math.round(ms)} ms` : ms < 60_000 ? `${(ms / 1000).toFixed(1)} s` : `${Math.floor(ms / 60_000)} min ${Math.round((ms % 60_000) / 1000)} s`)
const KIND = { model: "Thinking", tool: "Tool", person: "Waiting for a person", agent: "Agent" }

/** Where the time went, step by step. Waiting for a person is drawn as dots, because nobody was working. */
export function RunTrace({ label = "Run", spans, now, className, ...props }: RunTraceProps) {
  const id = React.useId()
  const last = Math.max(now ?? 0, ...spans.map((s) => s.end ?? now ?? s.start), 1)
  const known = new Set(spans.map((s) => s.id))
  const rows: { span: TraceSpan; level: number }[] = []
  const add = (parent: string | undefined, level: number, seen: Set<string>) => {
    // A parent that is missing or points at itself must not hide its children.
    for (const s of spans.filter((x) => (x.parent && known.has(x.parent) && x.parent !== x.id ? x.parent : undefined) === parent).sort((a, b) => a.start - b.start)) if (!seen.has(s.id)) (seen.add(s.id), rows.push({ span: s, level }), add(s.id, level + 1, seen))
  }
  const seen = new Set<string>()
  add(undefined, 0, seen)
  spans.forEach((s) => !seen.has(s.id) && rows.push({ span: s, level: 0 }))
  const waited = spans.filter((s) => s.kind === "person").reduce((n, s) => n + (s.end ?? now ?? s.start) - s.start, 0)
  return (
    <section aria-labelledby={id} data-slot="run-trace" className={cn("wrap-anywhere @container min-w-0 text-sm", className)} {...props}>
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 pb-2"><h4 id={id} className="font-semibold">{label}</h4><p className="text-quiet tabular-nums">{duration(last)}{waited > 0 && `, ${duration(waited)} of it waiting for a person`}</p></header>
      <ol role="list" className="grid border-t border-border">
        {rows.map(({ span: s, level }) => {
          const end = s.end ?? now ?? s.start
          const took = duration(end - s.start)
          const row = (
            <span className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 py-2 @xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_4.5rem]">
              <span className="flex min-w-0 items-center gap-2" style={{ paddingInlineStart: `${Math.min(level, 5) * 1.1}rem` }}>
                <StateMark state={s.state ?? (s.end === undefined ? "working" : "done")} size={14} />
                <span className="min-w-0 truncate">{s.title}<span className="sr-only">, {KIND[s.kind ?? "tool"].toLowerCase()}</span></span>
              </span>
              <span aria-hidden className="relative h-3 @max-xl:order-last @max-xl:col-span-2"><span className="absolute inset-x-0 top-1/2 h-px bg-border" /><span className={cn("absolute inset-y-0 min-w-0.5", s.kind === "person" ? "bg-warning [mask:var(--tp-dots-2)]" : s.kind === "model" ? "border border-agent-ink bg-agent-soft" : "bg-agent-ink")} style={{ insetInlineStart: `${(s.start / last) * 100}%`, width: `${Math.max(0.4, ((end - s.start) / last) * 100)}%` }} /></span>
              <span className="text-end whitespace-nowrap text-quiet tabular-nums">{took}</span>
            </span>
          )
          const more = s.details || s.facts?.length
          return (
            <li key={s.id} className="border-b border-border">
              {more ? <Disclosure><DisclosureTrigger>{row}</DisclosureTrigger><DisclosureContent><div className="grid gap-2 pb-3 text-quiet" style={{ paddingInlineStart: `${Math.min(level, 5) * 1.1 + 1.4}rem` }}>{s.facts && <p>{[KIND[s.kind ?? "tool"], ...s.facts].join(", ")}</p>}{s.details}</div></DisclosureContent></Disclosure> : <div className="flex pe-6.5">{row}</div>}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
