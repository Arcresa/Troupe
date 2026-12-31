"use client"

import * as React from "react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { Button, focusRing } from "@/components/troupe/button"
import { BarList } from "@/components/troupe/bar-list"
import { LineChart, type LineChartProps } from "@/components/troupe/line-chart"
import { Metric, type MetricProps } from "@/components/troupe/metric"
import { Segmented } from "@/components/troupe/segmented"
import { DataTable } from "@/components/troupe/data-table"
import { groupBy } from "@/lib/troupe/group"
import { cn } from "@/lib/utils"

export interface RunRecord {
  id: string
  agent: Agent
  task: string
  state: AgentState
  /** ISO date and time. */
  started: string
  /** Seconds. */
  took?: number
  /** In your currency. */
  cost?: number
}
export interface AgentOperationsProps extends Omit<React.ComponentProps<"section">, "title"> {
  title?: string
  metrics: Omit<MetricProps, "className">[]
  /** Cost, runs or anything else over time. */
  trend: Pick<LineChartProps, "label" | "points" | "format" | "limit">
  runs: RunRecord[]
  /** The spans of time to choose from. Every number on the page should follow it. */
  periods?: { value: string; label: string }[]
  period?: string
  onPeriodChange?: (value: string) => void
  onOpen?: (id: string) => void
  /** New numbers are on their way. The old ones stay, dimmed. */
  loading?: boolean
  money?: (amount: number) => string
  /** Anything else, such as a Schedule or Connections. */
  children?: React.ReactNode
}
/** How a whole team of agents is doing: what it costs, who does what, and every run. */
export function AgentOperations({ title = "Agents this week", metrics, trend, runs, periods, period, onPeriodChange, onOpen, loading, money = (n) => `$${n.toFixed(2)}`, className, children, ...props }: AgentOperationsProps) {
  const id = React.useId()
  const spent = [...groupBy(runs, (r) => r.agent.id).values()].map((rs) => ({ label: rs[0].agent.name, note: `${rs.length} ${rs.length === 1 ? "run" : "runs"}`, value: rs.reduce((s, r) => s + (r.cost ?? 0), 0) })).sort((a, b) => b.value - a.value)
  return (
    <section aria-labelledby={id} data-slot="agent-operations" className={cn("@container grid min-w-0 gap-8", className)} {...props}>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={id} className="font-heading text-2xl font-semibold">{title}</h2>
        {periods && period && onPeriodChange && <Segmented label="Period" value={period} onValueChange={onPeriodChange} options={periods} />}
      </header>
      <div aria-busy={loading || undefined} className={cn("grid min-w-0 gap-8", loading && "tp-dim")}>
        <div className="grid grid-cols-2 gap-x-6 gap-y-5 @3xl:grid-cols-4">{metrics.map((m) => <Metric key={m.label} {...m} />)}</div>
        <div className="grid min-w-0 gap-8 @3xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <LineChart {...trend} height={210} />
          <div className="grid min-w-0 content-start gap-3"><h3 className="text-sm font-medium">Cost by agent</h3>{spent.length ? <BarList label="Cost by agent" items={spent} format={money} /> : <p className="text-sm text-quiet">No runs in this period.</p>}</div>
        </div>
        <div className="grid min-w-0 gap-3">
          <h3 className="text-sm font-medium">Runs</h3>
          <DataTable
            label="Runs" rows={runs} rowId={(r) => r.id} rowLabel={(r) => r.task} defaultSort={{ key: "started", down: true }} empty="No runs in this period." className="max-h-[26rem]"
            columns={[
              { key: "task", header: "Task", sort: (r) => r.task, className: "min-w-52", cell: (r) => (onOpen ? <Button variant="bare" onClick={() => onOpen(r.id)} className={cn("min-h-6 text-start wrap-anywhere hover:underline", focusRing)}>{r.task}</Button> : r.task) },
              { key: "agent", header: "Agent", sort: (r) => r.agent.name, cell: (r) => <span className="flex items-center gap-2"><AgentAvatar agent={r.agent} size={24} decorative />{r.agent.name}</span> },
              { key: "state", header: "State", sort: (r) => r.state, cell: (r) => <AgentStateLabel state={r.state} /> },
              { key: "started", header: "Started", wide: true, sort: (r) => r.started, cell: (r) => <time dateTime={r.started} className="whitespace-nowrap text-quiet">{new Date(r.started).toLocaleString("en", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })}</time> },
              { key: "took", header: "Took", align: "end", wide: true, sort: (r) => r.took ?? null, cell: (r) => (r.took === undefined ? undefined : r.took < 60 ? `${Math.round(r.took)} s` : `${Math.round(r.took / 60)} min`) },
              { key: "cost", header: "Cost", align: "end", sort: (r) => r.cost ?? null, cell: (r) => (r.cost === undefined ? undefined : money(r.cost)) },
            ]}
          />
        </div>
        {children}
      </div>
    </section>
  )
}
