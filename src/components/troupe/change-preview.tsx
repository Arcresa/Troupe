"use client"

import * as React from "react"
import { ArrowRight } from "lucide-react"
import { useAgentScope } from "@/components/troupe/agent-scope"
import { Button } from "@/components/troupe/button"
import { Checkbox } from "@/components/troupe/checkbox"
import { Label } from "@/components/troupe/label"
import { cn } from "@/lib/utils"

export interface PlannedChange {
  id: string
  /** What is changed: "Sheet A-301, roof line". */
  target: string
  before?: string
  /** Leave it out when the thing is removed. */
  after?: string
  /** Why this one. */
  reason?: string
  /** Can't be undone later. Starts unticked, so that someone has to choose it. */
  permanent?: boolean
}
export interface ChangePreviewProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** Says how much would change: "Update 4 sheets". */
  title: string
  changes: PlannedChange[]
  /** Called with the ids that stayed ticked. */
  onApply: (ids: string[]) => void
  /** Leaves the work to the person. */
  onDecline: () => void
  applyLabel?: (count: number) => string
  declineLabel?: string
  /** The changes are being made. */
  busy?: boolean
}
/** Every change before it is made, old beside new. People can leave some out and let the rest go ahead. */
export function ChangePreview({ title, changes, onApply, onDecline, applyLabel = (n) => (n === 1 ? "Make 1 change" : `Make ${n} changes`), declineLabel = "I'll do it myself", busy, className, ...props }: ChangePreviewProps) {
  const id = React.useId()
  const { agent } = useAgentScope()
  const [off, setOff] = React.useState(() => new Set(changes.filter((c) => c.permanent).map((c) => c.id)))
  const on = changes.filter((c) => !off.has(c.id))
  return (
    <section aria-labelledby={id} data-slot="change-preview" className={cn("wrap-anywhere grid min-w-0 gap-3 rounded-xl border border-agent-line bg-background p-4", className)} {...props}>
      <header className="grid gap-0.5"><h4 id={id} className="font-heading text-base font-semibold">{title}</h4><p className="text-sm text-quiet">Nothing has changed yet. {agent ? `${agent.name} will only make what you leave ticked.` : "Only what you leave ticked will be made."}</p></header>
      <ul role="list" className="grid border-t border-border">
        {changes.map((c) => (
          <li key={c.id} className="flex items-start gap-3 border-b border-border py-3 text-sm">
            <Checkbox id={`${id}${c.id}`} disabled={busy} checked={!off.has(c.id)} aria-describedby={`${id}${c.id}-d`} onCheckedChange={(v) => setOff((s) => (v ? new Set([...s].filter((x) => x !== c.id)) : new Set([...s, c.id])))} className="mt-0.5" />
            <div className="grid min-w-0 flex-1 gap-1">
              <Label htmlFor={`${id}${c.id}`} className="text-[length:inherit] wrap-anywhere">{c.target}</Label>
              <div id={`${id}${c.id}-d`} className="grid gap-1">
                {(c.before !== undefined || c.after !== undefined) && (
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    {c.before !== undefined && <><span className="sr-only">From </span><del className="wrap-anywhere text-quiet decoration-1">{c.before}</del></>}
                    {c.before !== undefined && <ArrowRight aria-hidden className="size-3.5 shrink-0 text-quiet rtl:rotate-180" />}
                    {c.after !== undefined ? <><span className="sr-only"> to </span><ins className="bg-agent-soft px-1 wrap-anywhere text-agent-ink no-underline">{c.after}</ins></> : <span className="text-alarm">removed</span>}
                  </p>
                )}
                {c.reason && <p className="wrap-anywhere text-quiet">{c.reason}</p>}
                {c.permanent && <p className="text-alarm">Can't be undone. Tick it to include it.</p>}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Button variant="agent" aria-disabled={busy || !on.length} onClick={() => !busy && on.length && onApply(on.map((c) => c.id))}>{busy ? "Making the changes" : on.length ? applyLabel(on.length) : "Nothing is ticked"}</Button>
        <Button variant="outline" disabled={busy} onClick={onDecline}>{declineLabel}</Button>
      </div>
    </section>
  )
}
