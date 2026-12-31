"use client"

import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { Approval, type ApprovalDecision, type ApprovalProps } from "@/components/troupe/approval"
import { AgentScope } from "@/components/troupe/agent-scope"
import { NightShift, type NightShiftProps } from "@/components/troupe/night-shift"
import { type ResultItem, Results } from "@/components/troupe/results"
import { cn } from "@/lib/utils"

export interface MorningReportProps extends Omit<React.ComponentProps<"div">, "results"> {
  /** Who it is for. */
  name: string
  /** One sentence that would do if nothing else were read. */
  summary: string
  night: Omit<NightShiftProps, "value" | "onValueChange">
  /** What stopped because it needs a person. */
  questions: ({ id: string; agent: Agent } & Omit<ApprovalProps, "decision" | "onDecide">)[]
  onDecide: (id: string, decision: ApprovalDecision) => void
  results: ResultItem[]
  onRetryItem?: (id: string) => void
}
/** What happened while you slept. The building shows the whole night, and under it is only what still needs you. */
export function MorningReport({ name, summary, night, questions, onDecide, results, onRetryItem, className, ...props }: MorningReportProps) {
  const [at, setAt] = React.useState<string | null>(night.runs.find((r) => r.outcome !== "done")?.id ?? night.runs[0]?.id ?? null)
  const [decided, setDecided] = React.useState<Record<string, ApprovalDecision>>({})
  const left = questions.filter((q) => !decided[q.id]).length
  return (
    <div data-slot="morning-report" className={cn("wrap-anywhere @container min-w-0 bg-background text-foreground", className)} {...props}>
      <header className="dark grid gap-4 bg-background px-6 pt-10 text-foreground @3xl:px-10 @3xl:pt-14"><h1 className="font-heading text-[clamp(2.75rem,8cqw,5.75rem)] leading-[0.94] font-medium text-balance">Good morning, {name}</h1><p className="max-w-[52ch] text-lg text-quiet">{summary}</p></header>
      <NightShift {...night} value={at} onValueChange={setAt} />
      <div className="grid gap-x-10 gap-y-12 p-6 text-sm @3xl:p-10 @4xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section className="grid content-start gap-4"><h2 className="font-heading text-xl font-semibold">{left ? `${left === 1 ? "One question" : `${left} questions`} for you` : "All answered"}</h2>{questions.map(({ id, agent, ...q }) => <AgentScope key={id} agent={agent} state={decided[id] ? "done" : "waiting"}><Approval {...q} headingLevel={3} decision={decided[id] ?? null} onDecide={(d) => (setDecided((x) => ({ ...x, [id]: d })), onDecide(id, d))} /></AgentScope>)}</section>
        <section className="grid content-start gap-4"><h2 className="font-heading text-xl font-semibold">Ready for you</h2><Results items={results} onRetryItem={onRetryItem} /></section>
      </div>
    </div>
  )
}
