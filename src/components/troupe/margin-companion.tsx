"use client"

import * as React from "react"
import { Check, Undo2, X } from "lucide-react"
import type { Agent } from "@/lib/troupe/agent"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Button } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface MarginNote {
  id: string
  /** The paragraph it stands beside. */
  paragraph: string
  /** The words it is about, exactly as they are in the paragraph. */
  about: string
  by: Agent
  /** What the agent says. */
  text: string
  /** What it would write there. Without it, it is only a remark. */
  instead?: string
  /** What became of it. */
  decision?: "taken" | "left"
}
export interface MarginCompanionProps extends Omit<React.ComponentProps<"article">, "title"> {
  title: string
  /** The text, paragraph by paragraph. */
  paragraphs: { id: string; text: string }[]
  /** What agents have to say about it. */
  notes: MarginNote[]
  /** Called with a decision, or with nothing when it is taken back. */
  onDecide: (id: string, decision: "taken" | "left" | undefined) => void
  /** Who is still reading. */
  reading?: Agent
}
/** An agent that reads along and writes in the margin. The text stays yours: its words come in only when you take them. */
export function MarginCompanion({ title, paragraphs, notes, onDecide, reading, className, ...props }: MarginCompanionProps) {
  useAnnounce()
  const [on, setOn] = React.useState<string | null>(null)
  const open = notes.filter((n) => !n.decision).length
  const words = (text: string, own: MarginNote[]) => {
    // Cut at every place somebody has something to say about.
    let parts: (string | React.ReactElement)[] = [text]
    for (const n of own)
      parts = parts.flatMap((p) => {
        if (typeof p !== "string") return [p]
        const i = p.indexOf(n.about)
        if (i < 0) return [p]
        const taken = n.decision === "taken" && n.instead !== undefined
        const mark = (
          <AgentScope key={n.id} agent={n.by} asChild>
            <mark onPointerEnter={() => setOn(n.id)} onPointerLeave={() => setOn(null)} className={cn("bg-transparent text-inherit transition-colors duration-150 [box-decoration-break:clone]", n.decision === undefined && "border-b-2 border-agent-line", n.decision === undefined && on === n.id && "bg-agent-soft", taken && "tp-word bg-agent-soft")}>{taken ? n.instead : n.about}</mark>
          </AgentScope>
        )
        return [p.slice(0, i), mark, p.slice(i + n.about.length)]
      })
    return parts
  }
  const decide = (n: MarginNote, d: "taken" | "left" | undefined) => (announce(d === "taken" ? "Changed in the text" : d === "left" ? "Left as it was" : "Taken back"), onDecide(n.id, d))
  return (
    <article data-slot="margin-companion" className={cn("wrap-anywhere @container min-w-0 bg-background text-foreground", className)} {...props}>
      <header className="flex flex-wrap items-center justify-between gap-4 pb-8"><h1 className="max-w-[24ch] font-heading text-4xl leading-tight font-semibold text-balance">{title}</h1><p role="status" className="flex items-center gap-2.5 text-sm text-quiet">{reading ? <><AgentAvatar agent={reading} state="thinking" size={28} decorative />{reading.name} is reading along</> : open ? `${open} ${open === 1 ? "note" : "notes"} in the margin` : "Nothing left in the margin"}</p></header>
      <div className="grid gap-y-7">
        {paragraphs.map((p) => {
          const own = notes.filter((n) => n.paragraph === p.id)
          return (
            <div key={p.id} className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-4 @2xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
              <p className="max-w-[62ch] text-lg leading-[1.7] text-pretty">{words(p.text, own)}</p>
              {own.length > 0 && (
                <ul role="list" aria-label="In the margin" className="grid content-start gap-3 text-sm">
                  {own.map((n) => (
                    <AgentScope key={n.id} agent={n.by} asChild>
                      <li onPointerEnter={() => setOn(n.id)} onPointerLeave={() => setOn(null)} onFocus={() => setOn(n.id)} onBlur={() => setOn(null)} className={cn("tp-word border-s-2 ps-4 transition-colors", n.decision ? "border-border" : on === n.id ? "border-agent-ink" : "border-agent-line")}>
                        {n.decision ? (
                          <p className="flex min-h-8 items-center gap-2 text-quiet">{n.decision === "taken" ? <Check aria-hidden className="size-4 text-success" /> : <X aria-hidden className="size-4" />}{n.decision === "taken" ? `${n.by.name}'s words` : "Left as it was"}<Button variant="ghost" size="sm" className="ms-auto" onClick={() => decide(n, undefined)}><Undo2 /> Undo</Button></p>
                        ) : (
                          <div className="grid gap-2.5">
                            <p className="flex gap-2.5"><AgentAvatar agent={n.by} size={24} decorative className="mt-0.5 shrink-0" /><span className="text-pretty"><span className="sr-only">{n.by.name} about “{n.about}”: </span>{n.text}</span></p>
                            {n.instead !== undefined && <p className="font-medium">“{n.instead}”</p>}
                            <div className="flex flex-wrap gap-1.5">{n.instead !== undefined && <Button variant="agent" size="sm" onClick={() => decide(n, "taken")}>Use this</Button>}<Button variant={n.instead === undefined ? "outline" : "ghost"} size="sm" onClick={() => decide(n, "left")}>{n.instead === undefined ? "Got it" : "Leave mine"}</Button></div>
                          </div>
                        )}
                      </li>
                    </AgentScope>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>
    </article>
  )
}
