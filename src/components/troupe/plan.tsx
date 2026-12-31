"use client"

import * as React from "react"
import { ArrowDown, ArrowUp, X } from "lucide-react"
import type { AgentState } from "@/lib/troupe/agent"
import { useFlip } from "@/hooks/troupe/use-flip"
import { announce } from "@/hooks/troupe/use-announce"
import { AgentCard } from "@/components/troupe/agent-card"
import { Roll } from "@/components/troupe/roll"
import { StateMark } from "@/components/troupe/state-mark"
import { IconButton } from "@/components/troupe/icon-button"
import { cn } from "@/lib/utils"

export type PlanStepStatus = "todo" | "active" | "done" | "failed" | "skipped" | "waiting"
export interface PlanStep {
  id: string
  title: string
  /** Progress or a result: "Compared 6 of 9". */
  note?: string
  status: PlanStepStatus
}

const MARK: Record<PlanStepStatus, AgentState> = { todo: "idle", active: "working", done: "done", failed: "error", skipped: "offline", waiting: "waiting" }
const SPOKEN: Record<PlanStepStatus, string> = { todo: "to do", active: "in progress", done: "done", failed: "failed", skipped: "skipped", waiting: "needs you" }

export interface PlanProps extends Omit<React.ComponentProps<"section">, "onChange" | "title"> {
  title?: string
  steps: PlanStep[]
  /** Makes unstarted steps movable and removable. Best shown before the run begins. */
  onStepsChange?: (steps: PlanStep[]) => void
}

/** What the agent intends to do, in order, and how far it has got. */
export function Plan({ title = "Plan", steps, onStepsChange, className, children, ...props }: PlanProps) {
  const id = React.useId()
  const list = useFlip<HTMLOListElement>(steps)
  const done = steps.filter((s) => s.status === "done").length
  const move = (from: number, to: number) => {
    const next = [...steps]
    next.splice(to, 0, ...next.splice(from, 1))
    onStepsChange?.(next)
    announce(`${steps[from].title} is now step ${to + 1}`)
  }
  return (
    <AgentCard>
      <section aria-labelledby={id} data-slot="plan" className={cn("wrap-anywhere grid gap-1 p-1", className)} {...props}>
        <header className="flex items-baseline justify-between gap-3 px-3 pt-2.5 pb-1.5">
          <h4 id={id} className="min-w-0 text-sm font-semibold wrap-anywhere">{title}</h4>
          <span className="shrink-0 text-[13px] text-quiet tabular-nums"><Roll>{done}</Roll> of {steps.length} done</span>
        </header>
        <ol ref={list} role="list" className="grid rounded-lg border border-border bg-card p-1">
          {steps.map((s, i) => {
            const editable = onStepsChange && s.status === "todo"
            return (
              <li key={s.id} data-flip={s.id} aria-current={s.status === "active" ? "step" : undefined} className={cn("flex min-h-10 items-start gap-3 rounded-lg px-2 py-2.5 text-sm transition-colors duration-300", s.status === "active" ? "bg-muted" : "bg-card")}>
                <StateMark state={MARK[s.status]} className="ms-1 mt-0.5" />
                <span className="grid min-w-0 flex-1">
                  <span className={cn("wrap-anywhere", s.status === "active" && "tp-shimmer font-medium", s.status === "skipped" && "text-quiet line-through")}>{s.title}<span className="sr-only">, {SPOKEN[s.status]}</span></span>
                  {s.note && <span className="text-[13px] text-quiet wrap-anywhere">{s.note}</span>}
                </span>
                {editable && (
                  <span className="-my-0.5 flex shrink-0 text-quiet">
                    <IconButton size="icon-xs" label={`Move up: ${s.title}`} disabled={i === 0 || steps[i - 1].status !== "todo"} onClick={() => move(i, i - 1)}><ArrowUp /></IconButton>
                    <IconButton size="icon-xs" label={`Move down: ${s.title}`} disabled={i === steps.length - 1} onClick={() => move(i, i + 1)}><ArrowDown /></IconButton>
                    <IconButton size="icon-xs" label={`Remove: ${s.title}`} onClick={() => (onStepsChange(steps.filter((x) => x.id !== s.id)), announce(`${s.title} removed`))}><X /></IconButton>
                  </span>
                )}
              </li>
            )
          })}
        </ol>
        {children}
      </section>
    </AgentCard>
  )
}
