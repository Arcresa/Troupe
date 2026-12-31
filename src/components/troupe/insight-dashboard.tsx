"use client"

import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AreaChart, type AreaChartProps } from "@/components/troupe/area-chart"
import { BarList } from "@/components/troupe/bar-list"
import { Button } from "@/components/troupe/button"
import { DonutChart } from "@/components/troupe/donut-chart"
import { Heatmap, type HeatmapProps } from "@/components/troupe/heatmap"
import { Leaderboard, type LeaderboardProps } from "@/components/troupe/leaderboard"
import { Metric, type MetricProps } from "@/components/troupe/metric"
import { Segmented } from "@/components/troupe/segmented"
import { Sparkline } from "@/components/troupe/sparkline"
import { cn } from "@/lib/utils"

export interface InsightDashboardProps extends Omit<React.ComponentProps<"div">, "title"> {
  title: string
  /** An agent that has read the numbers and says what matters in them. */
  reader: Agent
  /** What it found, the most important first. Each can lead somewhere. */
  findings: { id: string; text: React.ReactNode; action?: string }[]
  /** Called when somebody follows a finding. */
  onFinding?: (id: string) => void
  /** The numbers people ask for first, each with its last days. */
  metrics: (Omit<MetricProps, "className"> & { days?: number[] })[]
  /** Who did how much, day by day. */
  work: Pick<AreaChartProps, "label" | "series" | "points" | "format">
  /** When people ask. */
  hours: Pick<HeatmapProps, "label" | "columns" | "rows">
  /** How runs end. */
  outcomes: { label: string; value: number }[]
  /** What stopped them. */
  stops: { label: string; value: number; note?: string }[]
  /** Who did most. */
  ranking: Pick<LeaderboardProps, "label" | "entries">
  /** The spans of time to choose from. */
  periods: { value: string; label: string }[]
  /** The one that is shown. */
  period: string
  /** Called with another span. Every number should follow it. */
  onPeriodChange: (value: string) => void
}
/** Numbers laid out like a sheet of drawings, and an agent that says in words what is worth looking at. */
export function InsightDashboard({ title, reader, findings, onFinding, metrics, work, hours, outcomes, stops, ranking, periods, period, onPeriodChange, className, ...props }: InsightDashboardProps) {
  const cell = "min-w-0 bg-background p-5 @3xl:p-7"
  const h2 = "pb-4 text-sm font-medium"
  return (
    <div data-slot="insight-dashboard" className={cn("wrap-anywhere @container flex min-h-full min-w-0 flex-col bg-background text-sm text-foreground", className)} {...props}>
      <header className="flex flex-wrap items-center justify-between gap-4 px-5 py-6 @3xl:px-7"><h1 className="font-heading text-4xl font-medium @3xl:text-5xl">{title}</h1><Segmented label="Period" value={period} onValueChange={onPeriodChange} options={periods} /></header>
      <div className="grid gap-px border-y border-border bg-border @4xl:grid-cols-12">
        <section aria-label={`What ${reader.name} found`} className="dark bg-background p-5 text-foreground @3xl:p-7 @4xl:col-span-5 @4xl:row-span-2">
          <div className="flex items-center gap-3 pb-6"><AgentAvatar agent={reader} size={40} decorative /><p className="text-quiet">{reader.name} read the numbers this morning</p></div>
          <ol className="grid gap-5">{findings.map((f, i) => <li key={f.id} className={cn("grid justify-items-start gap-2.5", i && "border-t border-border pt-5")}><p className={cn("text-pretty", i ? "text-base text-quiet" : "font-heading text-2xl leading-snug font-medium")}>{f.text}</p>{f.action && <Button size="sm" variant="outline" onClick={() => onFinding?.(f.id)}>{f.action}</Button>}</li>)}</ol>
        </section>
        <div className="grid gap-px @md:grid-cols-2 @4xl:col-span-7">{metrics.map((m) => { const { days, ...rest } = m; return <div key={m.label} className={cn(cell, "flex items-end justify-between gap-4")}><Metric {...rest} />{days && <Sparkline label={`${m.label}, last days`} values={days} width={104} height={36} className="shrink-0" />}</div> })}</div>
        <section className={cn(cell, "@4xl:col-span-7")}><AreaChart {...work} height={220} /></section>
        <section className={cn(cell, "@4xl:col-span-5")}><DonutChart label="How runs end" parts={outcomes} size={148} /></section>
        <section className={cn(cell, "@4xl:col-span-7")}><Heatmap {...hours} /></section>
        <section className={cn(cell, "@4xl:col-span-5")}><h2 className={h2}>What stopped them</h2><BarList label="What stopped them" items={stops} /></section>
        <section className={cn(cell, "@4xl:col-span-7")}><Leaderboard {...ranking} /></section>
      </div>
    </div>
  )
}
