"use client"

import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentChat, type AgentChatProps } from "@/components/troupe/agent-chat"
import { AgentScope } from "@/components/troupe/agent-scope"
import { type Autonomy, AutonomyPicker } from "@/components/troupe/autonomy-picker"
import { Badge } from "@/components/troupe/badge"
import { Button } from "@/components/troupe/button"
import { Label } from "@/components/troupe/label"
import { type ModelOption, ModelSelect } from "@/components/troupe/model-select"
import { NumberField } from "@/components/troupe/number-field"
import { TagInput } from "@/components/troupe/tag-input"
import { Textarea } from "@/components/troupe/textarea"
import { type ToolPermission, ToolPermissions } from "@/components/troupe/tool-permissions"
import { cn } from "@/lib/utils"

export interface AgentSetup {
  instructions: string
  /** What it should be asked for. */
  skills: string[]
  model: string
  autonomy: Autonomy
  tools: ToolPermission[]
  /** The most one task may cost, and the longest it may take in minutes. */
  cost: number | null
  minutes: number | null
}
export interface AgentStudioProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  agent: Agent
  value: AgentSetup
  onValueChange: (value: AgentSetup) => void
  /** The models to choose from. */
  models: ModelOption[]
  /** The version that works now: "Version 3". */
  version: string
  /** What is different from it, in a few words each. */
  changes?: string[]
  /** Puts the new version to work. */
  onRelease: () => void
  /** Throws the changes away. */
  onDiscard?: () => void
  /** The conversation beside it, in which the new version is tried out. */
  trial: Pick<AgentChatProps, "messages" | "status" | "onSend"> & Partial<AgentChatProps>
}
/** Where an agent is set up and tried out in one place: what it is told on one side, how it answers on the other. */
export function AgentStudio({ agent, value, onValueChange, models, version, changes = [], onRelease, onDiscard, trial, className, ...props }: AgentStudioProps) {
  const id = React.useId()
  const set = (part: Partial<AgentSetup>) => onValueChange({ ...value, ...part })
  const part = "grid gap-3 border-t border-border pt-6"
  const h2 = "font-heading text-lg font-semibold"
  return (
    <AgentScope agent={agent} asChild>
      <div data-slot="agent-studio" className={cn("wrap-anywhere @container flex min-h-full min-w-0 flex-col bg-background text-sm text-foreground", className)} {...props}>
        <header className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-border px-5 py-4 @3xl:px-8">
          <AgentAvatar agent={agent} size={56} decorative />
          <div className="min-w-0 flex-[1_1_12rem]"><h1 className="font-heading text-2xl font-semibold">{agent.name}</h1><p className="text-quiet">{version} is at work{changes.length > 0 && `, ${changes.length} ${changes.length === 1 ? "change" : "changes"} not yet`}</p></div>
          {changes.length > 0 && <div className="flex gap-2">{onDiscard && <Button variant="ghost" onClick={onDiscard}>Undo them</Button>}<Button variant="agent" onClick={onRelease}>Put to work</Button></div>}
        </header>
        <div className="grid flex-1 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,27rem)]">
          <div className="grid content-start gap-7 p-5 @3xl:p-8">
            {changes.length > 0 && <ul role="list" aria-label={`Different from ${version}`} className="flex flex-wrap gap-1.5">{changes.map((c) => <li key={c}><Badge variant="agent">{c}</Badge></li>)}</ul>}
            <section className="grid gap-3"><h2 className={h2}><Label htmlFor={`${id}-i`} className="text-lg font-semibold">What it is told</Label></h2><Textarea id={`${id}-i`} rows={7} value={value.instructions} onChange={(e) => set({ instructions: e.target.value })} /></section>
            <section className={part}><h2 className={h2}><Label htmlFor={`${id}-s`} className="text-lg font-semibold">What to ask it for</Label></h2><TagInput id={`${id}-s`} noun="skill" placeholder="Add a skill" value={value.skills} onValueChange={(skills) => set({ skills })} /></section>
            <section className={part}><h2 className={h2}>How much it may do alone</h2><AutonomyPicker value={value.autonomy} onValueChange={(autonomy) => set({ autonomy })} /></section>
            <section className={part}><h2 className={h2}>What it may touch</h2><ToolPermissions tools={value.tools} onChange={(tool, permission) => set({ tools: value.tools.map((t) => (t.id === tool ? { ...t, permission } : t)) })} /></section>
            <section className={part}>
              <h2 className={h2}>Limits for one task</h2>
              <div className="grid gap-4 @xl:grid-cols-3">
                <div className="grid gap-1.5"><span className="text-quiet">Cost at most</span><NumberField label="Cost at most" value={value.cost} onValueChange={(cost) => set({ cost })} min={0} step={0.5} unit="$" /></div>
                <div className="grid gap-1.5"><span className="text-quiet">Time at most</span><NumberField label="Time at most" value={value.minutes} onValueChange={(minutes) => set({ minutes })} min={1} max={240} step={5} unit="min" /></div>
                <div className="grid content-start gap-1.5"><span className="text-quiet">Thinks with</span><div className="flex h-10 items-center"><ModelSelect models={models} value={value.model} onValueChange={(model) => set({ model })} /></div></div>
              </div>
            </section>
          </div>
          <section aria-label="Try it" className="grid min-h-[34rem] grid-rows-[auto_minmax(0,1fr)] border-border bg-muted @max-4xl:border-t @4xl:sticky @4xl:top-0 @4xl:max-h-[56rem] @4xl:border-s">
            <div className="flex items-center justify-between gap-3 px-5 pt-5"><h2 className={h2}>Try it</h2><span className="text-quiet">Nothing here is real</span></div>
            <div className="min-h-0 p-3"><AgentChat agent={agent} {...trial} className="h-full rounded-lg border border-border bg-background" /></div>
          </section>
        </div>
      </div>
    </AgentScope>
  )
}
