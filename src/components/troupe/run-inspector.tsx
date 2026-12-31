"use client"

import * as React from "react"
import { GitFork, RotateCcw } from "lucide-react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { BarList } from "@/components/troupe/bar-list"
import { Button, focusRing } from "@/components/troupe/button"
import { DataView } from "@/components/troupe/data-view"
import { DescriptionList, type Fact } from "@/components/troupe/description-list"
import { Notice } from "@/components/troupe/notice"
import { RunTrace, type TraceSpan } from "@/components/troupe/run-trace"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { StateMark } from "@/components/troupe/state-mark"
import { cn } from "@/lib/utils"

export interface InspectedRun {
  id: string
  title: string
  agent: Agent
  state: AgentState
  when: string
  took: string
  spans: TraceSpan[]
  /** Plain facts: model, cost, version. */
  facts: Fact[]
  /** Where the money or the time went. */
  shares?: { label: string; value: number; note?: string }[]
  /** What it was given, and what came back. */
  input: unknown
  output?: unknown
  /** What went wrong, said for people, and what would help. */
  problem?: { title: string; text?: string }
}
export interface RunInspectorProps extends Omit<React.ComponentProps<"div">, "title"> {
  title?: string
  /** The runs to choose from, the newest first. */
  runs: InspectedRun[]
  value: string
  onValueChange: (id: string) => void
  /** Does it once more, exactly as it was. */
  onAgain?: (id: string) => void
  /** Opens a copy that can be changed first. */
  onFork?: (id: string) => void
  /** How a share is written. */
  format?: (n: number) => string
}
/** One run, taken apart: every step on a line of time, what went in, what came out, and what went wrong. */
export function RunInspector({ title = "Runs", runs, value, onValueChange, onAgain, onFork, format, className, ...props }: RunInspectorProps) {
  const run = runs.find((r) => r.id === value) ?? runs[0]
  return (
    <div data-slot="run-inspector" className={cn("wrap-anywhere @container flex min-h-full min-w-0 flex-col bg-background text-sm text-foreground", className)} {...props}>
      <div className="grid flex-1 @3xl:grid-cols-[17rem_minmax(0,1fr)]">
        <nav aria-label={title} className="border-border bg-muted @max-3xl:border-b @3xl:border-e">
          <h1 className="px-5 pt-5 pb-3 font-heading text-xl font-semibold">{title}</h1>
          <ScrollArea label={`${title}, list`} className="@max-3xl:max-h-56" viewportClassName="@max-3xl:max-h-56">
            <ul role="list" className="grid gap-px px-2 pb-4">{runs.map((r) => (
              <li key={r.id}><AgentScope agent={r.agent} asChild><Button variant="bare" aria-current={r.id === run.id || undefined} onClick={() => onValueChange(r.id)} className={cn("grid w-full grid-cols-[1.25rem_minmax(0,1fr)] gap-x-2.5 rounded-md px-3 py-2.5 text-start hover:bg-accent aria-[current]:bg-background aria-[current]:inset-ring aria-[current]:inset-ring-border", focusRing)}><StateMark state={r.state} className="mt-0.5" /><span className="min-w-0"><span className="line-clamp-2 font-medium">{r.title}</span><span className="block text-[13px] text-quiet">{r.agent.name}, {r.when}</span></span></Button></AgentScope></li>
            ))}</ul>
          </ScrollArea>
        </nav>
        <AgentScope agent={run.agent} state={run.state} asChild>
          <article key={run.id} aria-label={run.title} className="tp-word grid min-w-0 content-start gap-8 p-5 @3xl:p-8">
            <header className="flex flex-wrap items-start gap-x-5 gap-y-4"><AgentAvatar agent={run.agent} state={run.state} size={64} decorative /><div className="grid min-w-0 flex-[1_1_14rem] gap-1"><h2 className="font-heading text-3xl leading-tight font-medium text-balance">{run.title}</h2><p className="flex flex-wrap gap-x-4 text-quiet"><AgentStateLabel state={run.state} /><span>{run.agent.name}, {run.when}</span><span>{run.took}</span></p></div><div className="flex flex-wrap gap-2">{onFork && <Button variant="outline" onClick={() => onFork(run.id)}><GitFork /> Change and run</Button>}{onAgain && <Button onClick={() => onAgain(run.id)}><RotateCcw /> Run again</Button>}</div></header>
            {run.problem && <Notice kind="error" title={run.problem.title}>{run.problem.text}</Notice>}
            <RunTrace label="What it did" spans={run.spans} />
            <div className="grid gap-8 @5xl:grid-cols-[minmax(0,1fr)_18rem]">
              <div className="grid min-w-0 content-start gap-5"><DataView label="What it was given" data={run.input} maxHeight={260} />{run.output !== undefined && <DataView label="What came back" data={run.output} maxHeight={260} />}</div>
              <aside aria-label="Facts" className="grid content-start gap-7"><DescriptionList items={run.facts} />{run.shares && <div className="grid gap-3"><h3 className="font-medium">Where it went</h3><BarList label="Where it went" items={run.shares} format={format} /></div>}</aside>
            </div>
          </article>
        </AgentScope>
      </div>
    </div>
  )
}
