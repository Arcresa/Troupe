"use client"

import * as React from "react"
import { ArrowLeft, ArrowRight, Check } from "lucide-react"
import type { Agent } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Button, focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface PresentationBoard {
  id: string
  /** What this board says, as a sentence. It is set very large. */
  title: string
  text?: string
  /** A model, a drawing or a photo, as large as the screen allows. */
  picture: React.ReactNode
  /** One number to remember. */
  fact?: { value: string; label: string }
  dark?: boolean
}
export interface ClientPresentationProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** Names the presentation: "Harbour Library, second stage". */
  title: string
  boards: PresentationBoard[]
  /** Who put it together. */
  agent?: Agent
  /** The last board asks for a yes. */
  ask: { question: string; yes: string; agreed?: boolean }
  onAgree: () => void
}
/** A design shown to a client, one idea to a board. It ends with the one question that matters. */
export function ClientPresentation({ title, boards, agent, ask, onAgree, className, ...props }: ClientPresentationProps) {
  const [at, setAt] = React.useState(0)
  const head = React.useRef<HTMLHeadingElement>(null)
  const b = boards[at]
  const last = at === boards.length - 1
  const go = (to: number) => to >= 0 && to < boards.length && (setAt(to), requestAnimationFrame(() => head.current?.focus({ preventScroll: true })))
  if (!b) return null
  return (
    <AgentScope agent={agent} asChild>
      <section
        aria-label={title} aria-roledescription="presentation" data-slot="client-presentation"
        onKeyDown={(e) => { const by = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (by && !(e.target as HTMLElement).closest("input,textarea,[role=slider],[role=radio]")) (e.preventDefault(), go(at + by)) }}
        className={cn("wrap-anywhere @container flex min-h-[inherit] min-w-0 flex-col bg-background text-sm text-foreground", b.dark && "dark", className)} {...props}
      >
        <div key={b.id} data-state="active" className="tp-turn grid flex-1 items-center gap-x-12 gap-y-8 p-6 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] @3xl:p-12">
          <div className="grid gap-6">
            <h1 ref={head} tabIndex={-1} className="font-heading text-[clamp(2.25rem,6.4cqw,5.5rem)] leading-[0.95] font-medium text-balance outline-none"><span className="sr-only">Board {at + 1} of {boards.length}: </span>{b.title}</h1>
            {b.text && <p className="max-w-[42ch] text-lg text-quiet">{b.text}</p>}
            {b.fact && <p className="border-t border-foreground pt-3"><span className="block font-heading text-5xl font-medium tabular-nums">{b.fact.value}</span><span className="text-quiet">{b.fact.label}</span></p>}
            {last && <div className="grid justify-items-start gap-3 bg-agent-soft p-5"><p className="font-heading text-xl font-semibold">{ask.question}</p>{ask.agreed ? <p className="flex items-center gap-2 font-medium text-success"><Check aria-hidden className="tp-stamp size-5" />Agreed. The studio has been told.</p> : <Button size="lg" variant="agent" onClick={onAgree}>{ask.yes}</Button>}</div>}
          </div>
          <div className="min-w-0">{b.picture}</div>
        </div>
        <footer className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border px-6 py-3 @3xl:px-12">
          <p className="me-auto flex min-w-0 items-center gap-2.5 text-quiet">{agent && <AgentAvatar agent={agent} size={28} decorative />}<span className="truncate">{title}{agent && `, put together by ${agent.name}`}</span></p>
          <ol role="list" aria-label="Boards" className="flex gap-1">{boards.map((x, i) => <li key={x.id}><Button variant="bare" aria-label={`Board ${i + 1}: ${x.title}`} aria-current={i === at ? "step" : undefined} onClick={() => go(i)} className={cn("group grid h-8 w-7 place-items-center rounded-sm", focusRing)}><span className="h-1.5 w-full bg-input/60 transition-colors duration-150 group-hover:bg-input group-aria-[current]:bg-foreground" /></Button></li>)}</ol>
          <div className="flex gap-1"><Button variant="outline" size="icon" aria-label="Board before" aria-disabled={at === 0} onClick={() => go(at - 1)}><ArrowLeft className="rtl:rotate-180" /></Button><Button size="icon" aria-label="Next board" aria-disabled={last} onClick={() => go(at + 1)}><ArrowRight className="rtl:rotate-180" /></Button></div>
        </footer>
      </section>
    </AgentScope>
  )
}
