"use client"

import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Badge } from "@/components/troupe/badge"
import { DataTable } from "@/components/troupe/data-table"
import { DotWall } from "@/components/troupe/dot-wall"
import { LineChart, type LineChartProps } from "@/components/troupe/line-chart"
import { NumberField } from "@/components/troupe/number-field"
import { Progress } from "@/components/troupe/progress"
import { Treemap, type TreemapProps } from "@/components/troupe/treemap"
import { resolveRecipe } from "@/lib/troupe/avatar-engine"
import { cn } from "@/lib/utils"

export interface SpendDashboardProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** The span it is about: "December". */
  title: string
  /** The most that may be spent in it. */
  limit: number
  /** What each agent has spent, and the most it may spend. */
  agents: { agent: Agent; spent: number; limit: number | null }[]
  /** Called with a new limit, or null for none. */
  onLimitChange: (agentId: string, limit: number | null) => void
  /** Where it is heading, in words: "About $234 by the end". */
  forecast?: string
  /** Day by day. */
  days: Pick<LineChartProps, "label" | "points" | "limit">
  /** What the money went to. */
  uses: TreemapProps["parts"]
  /** The runs that cost most. */
  runs: { id: string; task: string; agent: Agent; when: string; cost: number; why?: string }[]
  money?: (n: number) => string
}
/** What agents cost: a dot for every coin, a limit for every agent, and the few runs that cost most. */
export function SpendDashboard({ title, limit, agents, onLimitChange, forecast, days, uses, runs, money = (n) => `$${n.toFixed(2)}`, className, ...props }: SpendDashboardProps) {
  const [look, setLook] = React.useState<string | null>(null)
  const spent = agents.reduce((s, a) => s + a.spent, 0)
  const h2 = "font-heading text-xl font-semibold"
  const each = Math.max(1, Math.ceil(limit / 400))
  return (
    <div data-slot="spend-dashboard" className={cn("wrap-anywhere @container flex min-h-full min-w-0 flex-col bg-background text-sm text-foreground", className)} {...props}>
      <header className="dark grid gap-7 bg-background p-5 text-foreground @3xl:p-8">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <div className="grid gap-1"><h1 className="text-base text-quiet">Spent in {title}</h1><p className="font-heading text-[clamp(3rem,9cqw,6rem)] leading-[0.95] font-medium tabular-nums">{money(spent)}</p></div>
          <div className="grid gap-1 text-base @2xl:text-end"><p>{money(Math.max(0, limit - spent))} left of {money(limit)}</p>{forecast && <p className="text-quiet">{forecast}</p>}</div>
        </div>
        <DotWall label={`Spent in ${title}`} total={limit} each={each} value={look} format={money} parts={agents.map((a) => ({ id: a.agent.id, label: a.agent.name, value: a.spent, tone: resolveRecipe(a.agent.avatar ?? a.agent.id).tone }))} />
        <p className="text-quiet">One dot is {money(each)}</p>
      </header>
      <div className="grid gap-10 p-5 @3xl:p-8">
        <section className="grid gap-2">
          <h2 className={h2}>Who may spend how much</h2>
          <ul role="list">{agents.map((a) => {
            const full = a.limit === null ? 0 : (a.spent / a.limit) * 100
            return (
              <AgentScope key={a.agent.id} agent={a.agent} asChild>
                <li onPointerEnter={() => setLook(a.agent.id)} onPointerLeave={() => setLook(null)} onFocus={() => setLook(a.agent.id)} onBlur={() => setLook(null)} className="grid grid-cols-[auto_minmax(0,1fr)_9.5rem] items-center gap-x-4 gap-y-2 border-b border-border py-3.5 @2xl:grid-cols-[auto_9rem_minmax(0,1fr)_6rem_9.5rem]">
                  <AgentAvatar agent={a.agent} size={36} decorative />
                  <span className="min-w-0"><span className="block font-medium">{a.agent.name}</span><span className="text-quiet tabular-nums @2xl:hidden">{money(a.spent)}</span></span>
                  <span className="flex items-center gap-3 @max-2xl:order-last @max-2xl:col-span-full"><Progress label={`${a.agent.name}, used`} value={Math.min(100, full)} className="flex-1" />{full >= 90 && <Badge variant="warning">Nearly used up</Badge>}</span>
                  <span className="text-end tabular-nums @max-2xl:hidden">{money(a.spent)}</span>
                  <NumberField label={`Most ${a.agent.name} may spend`} value={a.limit} onValueChange={(v) => onLimitChange(a.agent.id, v)} min={0} step={5} unit="$" />
                </li>
              </AgentScope>
            )
          })}</ul>
        </section>
        <div className="grid gap-10 @4xl:grid-cols-2">
          <LineChart {...days} format={money} height={230} />
          <Treemap label="What it went to" parts={uses} format={money} ratio={1.9} />
        </div>
        <section className="grid gap-4">
          <h2 className={h2}>The dearest runs</h2>
          <DataTable label="The dearest runs" rows={runs} rowId={(r) => r.id} rowLabel={(r) => r.task} defaultSort={{ key: "cost", down: true }} columns={[
            { key: "task", header: "Task", className: "min-w-52", sort: (r) => r.task, cell: (r) => <span className="font-medium">{r.task}</span> },
            { key: "agent", header: "Agent", sort: (r) => r.agent.name, cell: (r) => <span className="flex items-center gap-2 whitespace-nowrap"><AgentAvatar agent={r.agent} size={24} decorative />{r.agent.name}</span> },
            { key: "why", header: "Why so much", wide: true, cell: (r) => r.why ?? "" },
            { key: "when", header: "When", wide: true, cell: (r) => <span className="text-quiet">{r.when}</span> },
            { key: "cost", header: "Cost", align: "end", sort: (r) => r.cost, cell: (r) => money(r.cost) },
          ]} />
        </section>
      </div>
    </div>
  )
}
