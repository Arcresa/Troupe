"use client"

import * as React from "react"
import { Play, Plus, Square } from "lucide-react"
import type { AgentState } from "@/lib/troupe/agent"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { Button } from "@/components/troupe/button"
import { EmptyState } from "@/components/troupe/empty-state"
import { Flow, type FlowEdge, type FlowNode } from "@/components/troupe/flow"
import { InlineEdit } from "@/components/troupe/inline-edit"
import { StateMark } from "@/components/troupe/state-mark"
import { Switch } from "@/components/troupe/switch"
import { cn } from "@/lib/utils"

export interface FlowStudioProps extends Omit<React.ComponentProps<"div">, "title"> {
  title: string
  /** Called when it gets another name. */
  onTitleChange: (title: string) => void
  /** It runs by itself when something sets it off. */
  live: boolean
  /** Called when it is switched on or off. */
  onLiveChange: (live: boolean) => void
  /** The steps and where they stand. */
  nodes: FlowNode[]
  /** The ways from one step to another. */
  edges: FlowEdge[]
  /** The step that is open beside the drawing. */
  value: string | null
  onValueChange: (id: string) => void
  /** Called when a step is moved, by hand or with the arrow keys. */
  onNodeMove?: (id: string, x: number, y: number) => void
  /** Steps that can be added, group by group. */
  steps: { title: string; items: { id: string; label: string; note?: string; icon?: React.ReactNode }[] }[]
  /** Called with the kind of step to add. */
  onAdd: (id: string) => void
  /** The fields of the open step. */
  children?: React.ReactNode
  /** Is it running this minute? */
  running?: boolean
  /** Starts it once. */
  onRun: () => void
  onStop?: () => void
  /** The last times it ran, the newest first. */
  runs: { id: string; when: string; what: string; state: AgentState; took?: string }[]
}
/** Where work is put together from steps: what can be added, how it goes, and what one step does. */
export function FlowStudio({ title, onTitleChange, live, onLiveChange, nodes, edges, value, onValueChange, onNodeMove, steps, onAdd, children, running, onRun, onStop, runs, className, ...props }: FlowStudioProps) {
  const id = React.useId()
  const open = nodes.find((n) => n.id === value)
  return (
    <div data-slot="flow-studio" className={cn("wrap-anywhere @container flex min-h-full min-w-0 flex-col bg-background text-sm text-foreground", className)} {...props}>
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-border px-5 py-3.5">
        <h1 className="min-w-0 flex-[1_1_16rem] font-heading text-xl font-semibold"><InlineEdit label="Name" value={title} onSave={onTitleChange} /></h1>
        <div className="flex items-center gap-4"><span className="flex items-center gap-2.5"><Switch id={`${id}-on`} checked={live} onCheckedChange={onLiveChange} aria-label="Runs by itself" /><span aria-hidden>Runs by itself</span></span>{running && onStop ? <Button variant="outline" onClick={onStop}><Square /> Stop</Button> : <Button onClick={onRun} loading={running}><Play /> Try it once</Button>}</div>
      </header>
      <div className="grid flex-1 @4xl:grid-cols-[minmax(0,1fr)_18rem] @7xl:grid-cols-[13.5rem_minmax(0,1fr)_19rem]">
        <section aria-label="Steps to add" className="grid content-start gap-5 border-border p-4 @max-7xl:border-b @2xl:@max-7xl:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] @4xl:@max-7xl:col-span-full @7xl:border-e">
          {steps.map((g) => <div key={g.title} className="grid gap-1"><h2 className="px-2 text-[13px] text-quiet">{g.title}</h2><ul role="list" className="grid gap-0.5 @max-2xl:grid-cols-2">{g.items.map((s) => <li key={s.id}><Button variant="ghost" onClick={() => onAdd(s.id)} title={s.note} className="group/add h-auto min-h-9 w-full justify-start gap-2.5 px-2 text-start font-normal">{s.icon}<span className="min-w-0 flex-1 truncate">{s.label}</span><Plus aria-hidden className="size-3.5 text-quiet opacity-0 transition-opacity group-hover/add:opacity-100 group-focus-visible/add:opacity-100" /></Button></li>)}</ul></div>)}
        </section>
        <div className="grid min-w-0 grid-rows-[minmax(22rem,1fr)_auto]">
          <Flow label={title} nodes={nodes} edges={edges} value={value} onValueChange={onValueChange} onNodeMove={onNodeMove} fit className="h-full rounded-none border-0" />
          <section aria-label="Last runs" className="border-t border-border px-5 py-4">
            <h2 className="pb-1 font-medium">Last runs</h2>
            <ul role="list">{runs.map((r) => <li key={r.id} className="flex items-center gap-3 border-b border-border py-2.5 last:border-0"><StateMark state={r.state} /><span className="min-w-0 flex-1 truncate">{r.what}</span><span className="text-quiet @max-xl:hidden">{r.when}</span>{r.took && <span className="w-16 text-end tabular-nums">{r.took}</span>}</li>)}</ul>
          </section>
        </div>
        <section aria-label="The open step" className="border-border p-5 @max-4xl:border-t @4xl:border-s">
          {open ? <div className="grid gap-5"><div className="flex items-center gap-3">{open.media}<div className="min-w-0"><h2 className="font-heading text-lg leading-tight font-semibold">{open.title}</h2>{open.state && open.state !== "idle" && <AgentStateLabel state={open.state} />}</div></div>{children}</div> : <EmptyState title="No step is open">Choose one on the drawing to see what it does.</EmptyState>}
        </section>
      </div>
    </div>
  )
}
