"use client"

import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Button } from "@/components/troupe/button"
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from "@/components/troupe/alert-dialog"
import { Rationale, type RationaleProps } from "@/components/troupe/rationale"
import { type ResultItem, Results } from "@/components/troupe/results"
import { duration, RunTrace, type TraceSpan } from "@/components/troupe/run-trace"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/troupe/tabs"
import { cn } from "@/lib/utils"

export interface RunReviewProps extends Omit<React.ComponentProps<"section">, "onSelect" | "results"> {
  agent: Agent
  /** What was asked for. */
  task: string
  /** What came out of it, in one or two sentences. */
  summary: React.ReactNode
  results: ResultItem[]
  trace?: TraceSpan[]
  /** Short facts, such as what it cost. */
  facts?: string[]
  why?: RationaleProps
  /** The work itself: a drawing, a comparison, a document. */
  output?: { label: string; content: React.ReactNode }
  onAccept?: () => void
  /** Takes everything back. `undoLoses` says what goes. */
  onUndo?: () => void
  undoLoses?: string
  onRetryFailed?: (ids: string[]) => void
  /** Once set, the buttons are replaced by these words. */
  decided?: string | null
}
/** What to look at when an agent has finished: the outcome, what it made, why, and where the time went. */
export function RunReview({ agent, task, summary, results, trace, facts = [], why, output, onAccept, onUndo, undoLoses = "Everything goes back to how it was before this run.", onRetryFailed, decided, className, ...props }: RunReviewProps) {
  const id = React.useId()
  const failed = results.some((r) => r.outcome === "failed")
  const running = results.some((r) => r.outcome === "running")
  const length = trace?.length ? Math.max(...trace.map((t) => t.end ?? t.start)) : 0
  const said = React.useRef<HTMLParagraphElement>(null)
  const was = React.useRef(decided)
  React.useEffect(() => {
    if (decided && !was.current) said.current?.focus()
    was.current = decided
  }, [decided])
  return (
    <AgentScope agent={agent} state={running ? "working" : failed ? "error" : "done"} asChild>
      <section aria-labelledby={id} data-slot="run-review" className={cn("wrap-anywhere @container grid min-w-0 gap-6", className)} {...props}>
        <header className="flex flex-wrap items-start gap-x-5 gap-y-4">
          <AgentAvatar agent={agent} state={running ? "working" : failed ? "error" : "done"} size={72} decorative />
          <div className="grid min-w-0 flex-[1_1_18rem] gap-1">
            <h2 id={id} className="font-heading text-xl font-semibold text-balance">{task}</h2>
            <div className="max-w-[68ch] text-sm">{summary}</div>
            <p className="text-[13px] text-quiet">{[agent.name, length && duration(length), ...facts].filter(Boolean).join(", ")}</p>
          </div>
          {decided ? <p ref={said} tabIndex={-1} className="text-sm text-quiet outline-none">{decided}</p> : (onAccept || onUndo) && (
            <div className="flex flex-wrap gap-2">
              {onAccept && <Button variant="agent" onClick={onAccept}>Accept the work</Button>}
              {onUndo && <AlertDialog><AlertDialogTrigger asChild><Button variant="outline">Take it all back</Button></AlertDialogTrigger><AlertDialogContent title="Take it all back?" description={undoLoses} confirm="Take it back" cancel="Keep it" onConfirm={onUndo} /></AlertDialog>}
            </div>
          )}
        </header>
        <Tabs defaultValue="results">
          <TabsList aria-label="Parts of this run"><TabsTrigger value="results">Outcome</TabsTrigger>{output && <TabsTrigger value="output">{output.label}</TabsTrigger>}{trace && <TabsTrigger value="trace">Where the time went</TabsTrigger>}</TabsList>
          <TabsContent value="results" className="grid content-start gap-5"><Results items={results} onRetryFailed={onRetryFailed} />{why && <Rationale {...why} />}</TabsContent>
          {output && <TabsContent value="output">{output.content}</TabsContent>}
          {trace && <TabsContent value="trace"><RunTrace spans={trace} /></TabsContent>}
        </Tabs>
      </section>
    </AgentScope>
  )
}
