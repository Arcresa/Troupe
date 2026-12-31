"use client"

import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Badge } from "@/components/troupe/badge"
import { Button, focusRing } from "@/components/troupe/button"
import { DescriptionList, type Fact } from "@/components/troupe/description-list"
import { EmptyState } from "@/components/troupe/empty-state"
import { HoldButton } from "@/components/troupe/hold-button"
import { Illustration } from "@/components/troupe/illustration"
import { Label } from "@/components/troupe/label"
import { Kbd } from "@/components/troupe/kbd"
import { Progress } from "@/components/troupe/progress"
import { Switch } from "@/components/troupe/switch"
import { announce } from "@/hooks/troupe/use-announce"
import { cn } from "@/lib/utils"

export interface DeskDecision {
  id: string
  agent: Agent
  /** The question with its real size: "Send 14 emails to suppliers?" */
  title: string
  reason?: string
  facts?: Fact[]
  /** What it is about: the letter, the change, the drawing. */
  evidence?: React.ReactNode
  /** How long the agent has been stopped: "4 min". */
  waiting: string
  /** Names the act: "Send 3 emails". */
  approveLabel: string
  /** Can't be undone. The button has to be held. */
  permanent?: boolean
  /** What you said to the same question before: "You said yes 14 times". */
  habit?: string
  /** What could be allowed for good. */
  rule?: string
}
export interface ApprovalDeskProps extends Omit<React.ComponentProps<"div">, "title"> {
  title?: string
  /** What is still open, the most urgent first. */
  items: DeskDecision[]
  /** How many were there at the start. */
  total: number
  /** Called with the answer, and with `always` when the rule was switched on. */
  onDecide: (id: string, decision: { approved: boolean; always: boolean }) => void
  /** The decision that is open. */
  value: string
  onValueChange: (id: string) => void
}
/** Every question that agents have, one at a time and with all there is to know. A for yes, D for no, S for later. */
export function ApprovalDesk({ title = "Waiting for you", items, total, onDecide, value, onValueChange, className, ...props }: ApprovalDeskProps) {
  const id = React.useId()
  const [always, setAlways] = React.useState(false)
  const head = React.useRef<HTMLHeadingElement>(null)
  const at = items.find((i) => i.id === value) ?? items[0]
  // The next question is a new page of its own, so the focus follows once it is there.
  const moved = React.useRef(false)
  React.useEffect(() => { if (moved.current) ((moved.current = false), head.current?.focus()) }, [at?.id])
  const go = (to?: string, follow = false) => { setAlways(false); moved.current = follow; if (to) onValueChange(to) }
  const next = () => items[(items.indexOf(at) + 1) % items.length]?.id
  const decide = (approved: boolean) => {
    const after = items.length > 1 ? next() : undefined
    onDecide(at.id, { approved, always: approved && always })
    announce(`${approved ? "Allowed" : "Not allowed"}. ${items.length - 1} left`)
    go(after, true)
  }
  const keys = (e: React.KeyboardEvent) => {
    if (!at || e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest("input, textarea, select, [role=dialog]")) return
    const k = e.key.toLowerCase()
    if (k === "a" && !at.permanent) (e.preventDefault(), decide(true))
    else if (k === "d") (e.preventDefault(), decide(false))
    else if (k === "s" && items.length > 1) (e.preventDefault(), go(next(), true))
  }
  const done = total - items.length
  return (
    <div data-slot="approval-desk" onKeyDown={keys} className={cn("wrap-anywhere @container flex min-h-full min-w-0 flex-col bg-background text-sm text-foreground", className)} {...props}>
      <div className="grid min-h-[42rem] flex-1 @3xl:grid-cols-[18rem_minmax(0,1fr)]">
        <nav aria-label={title} className="grid grid-cols-[minmax(0,1fr)] content-start gap-4 border-border bg-muted p-4 @max-3xl:border-b @3xl:border-e">
          <div className="grid gap-2 px-1"><h1 className="font-heading text-xl font-semibold">{title}</h1><Progress label="Decided" value={total ? (done / total) * 100 : 100} /><p className="text-[13px] text-quiet tabular-nums">{done} of {total} decided</p></div>
          <ul role="list" className="grid grid-cols-[minmax(0,1fr)] gap-px @max-3xl:hidden">{items.map((i) => <li key={i.id}><AgentScope agent={i.agent} asChild><Button variant="bare" aria-current={i.id === at?.id || undefined} onClick={() => go(i.id)} className={cn("flex w-full items-center gap-3 rounded-md p-2.5 text-start hover:bg-accent aria-[current]:bg-background aria-[current]:inset-ring aria-[current]:inset-ring-border", focusRing)}><AgentAvatar agent={i.agent} size={32} decorative /><span className="min-w-0 flex-1"><span className="line-clamp-2 font-medium">{i.title}</span><span className="block text-[13px] text-quiet">{i.agent.name}, {i.waiting}</span></span></Button></AgentScope></li>)}</ul>
        </nav>
        {!at ? <EmptyState picture={<Illustration name="done" className="w-40" />} title="Nothing waits for you" className="m-auto">Agents go on with their work. New questions appear here.</EmptyState> : (
          <AgentScope agent={at.agent} state="waiting" asChild>
            <section key={at.id} aria-labelledby={`${id}-t`} className="tp-word grid min-w-0 grid-rows-[minmax(0,1fr)_auto]">
              <div className="mx-auto grid w-full max-w-3xl content-start gap-7 p-5 @3xl:p-10">
                <div className="flex items-center gap-4"><AgentAvatar agent={at.agent} state="waiting" size={72} decorative /><p><span className="font-medium">{at.agent.name}</span><br /><span className="text-quiet">has waited {at.waiting}</span></p>{at.permanent && <Badge variant="destructive" className="ms-auto">Can't be undone</Badge>}</div>
                <div className="grid gap-3"><h2 ref={head} id={`${id}-t`} tabIndex={-1} className="font-heading text-3xl leading-tight font-medium text-balance outline-none @3xl:text-4xl">{at.title}</h2>{at.reason && <p className="max-w-[60ch] text-base text-pretty text-quiet">{at.reason}</p>}</div>
                {at.facts && <DescriptionList items={at.facts} />}
                {at.evidence}
              </div>
              <footer className="grid gap-3 border-t @3xl:sticky @3xl:bottom-0 border-border bg-background px-5 py-4 @3xl:px-10">
                {at.rule && !at.permanent && <Label htmlFor={`${id}-r`} className="flex items-center gap-3 font-normal"><Switch id={`${id}-r`} checked={always} onCheckedChange={setAlways} /><span>{at.rule}{at.habit && <span className="text-quiet"> {at.habit}</span>}</span></Label>}
                <div className="flex flex-wrap items-center gap-2">
                  {at.permanent ? <HoldButton onHold={() => decide(true)}>Hold to {at.approveLabel.charAt(0).toLowerCase() + at.approveLabel.slice(1)}</HoldButton> : <Button variant="agent" size="lg" onClick={() => decide(true)}>{at.approveLabel}<Kbd plain>A</Kbd></Button>}
                  <Button variant="outline" size="lg" onClick={() => decide(false)}>Don't allow<Kbd plain>D</Kbd></Button>
                  {items.length > 1 && <Button variant="ghost" size="lg" className="ms-auto" onClick={() => go(next(), true)}>Later<Kbd plain>S</Kbd></Button>}
                </div>
              </footer>
            </section>
          </AgentScope>
        )}
      </div>
    </div>
  )
}
