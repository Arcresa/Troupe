"use client"

import * as React from "react"
import { RotateCcw } from "lucide-react"
import type { AgentState } from "@/lib/troupe/agent"
import { AgentCard } from "@/components/troupe/agent-card"
import { StateMark } from "@/components/troupe/state-mark"
import { Button } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface ResultItem {
  id: string
  /** What was to be done, as a result: "Structure: 4 sections sent". */
  title: string
  outcome: "done" | "failed" | "skipped" | "running"
  /** For a failure, what went wrong and which service caused it. */
  detail?: React.ReactNode
}
export interface ResultsProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** The headline when you want your own. Otherwise it is counted: "2 of 3 done". */
  title?: string
  items: ResultItem[]
  /** Tries only what failed. Called with those ids. */
  onRetryFailed?: (ids: string[]) => void
  onRetryItem?: (id: string) => void
}
const MARK: Record<ResultItem["outcome"], AgentState> = { done: "done", failed: "error", skipped: "offline", running: "working" }
const WORD = { done: "done", failed: "failed", skipped: "skipped", running: "trying again" }
const ORDER = { failed: 0, running: 1, done: 2, skipped: 3 }

/** What came of a job with several parts. A part that failed never hides the ones that worked. */
export function Results({ title, items, onRetryFailed, onRetryItem, className, ...props }: ResultsProps) {
  const id = React.useId()
  const failed = items.filter((i) => i.outcome === "failed")
  const done = items.filter((i) => i.outcome === "done").length
  return (
    <AgentCard asChild>
      <section aria-labelledby={id} data-slot="results" className={cn("wrap-anywhere grid min-w-0 gap-1 p-1", className)} {...props}>
        <header className="flex min-h-11 flex-wrap items-center justify-between gap-2 ps-3 pe-1">
          <h4 id={id} className="text-sm font-semibold">{title ?? (done === items.length ? `All ${done} done` : `${done} of ${items.length} done`)}{failed.length > 0 && <span className="font-normal text-alarm">, {failed.length} to fix</span>}</h4>
          {onRetryFailed && failed.length > 0 && <Button size="sm" onClick={() => onRetryFailed(failed.map((f) => f.id))}><RotateCcw /> {failed.length === 1 ? "Try it again" : `Try those ${failed.length} again`}</Button>}
        </header>
        <ul role="list" className="grid rounded-lg border border-border bg-card">
          {[...items].sort((a, b) => ORDER[a.outcome] - ORDER[b.outcome]).map((i) => (
            <li key={i.id} className="flex items-start gap-3 border-border p-3 text-sm not-first:border-t">
              <StateMark state={MARK[i.outcome]} className="mt-0.5" />
              <div className="grid min-w-0 flex-1 gap-0.5"><p className={cn("wrap-anywhere", i.outcome === "failed" && "font-medium", i.outcome === "skipped" && "text-quiet")}>{i.title}<span className="sr-only">, {WORD[i.outcome]}</span></p>{i.detail && <div className="wrap-anywhere text-quiet">{i.detail}</div>}</div>
              {onRetryItem && i.outcome === "failed" && failed.length > 1 && <Button size="sm" variant="outline" onClick={() => onRetryItem(i.id)} aria-label={`Try again: ${i.title}`}>Try again</Button>}
            </li>
          ))}
        </ul>
      </section>
    </AgentCard>
  )
}
