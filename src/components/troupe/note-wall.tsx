"use client"

import * as React from "react"
import { ArrowLeft, ArrowRight, Plus, Shuffle } from "lucide-react"
import type { Agent } from "@/lib/troupe/agent"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { useFlip } from "@/hooks/troupe/use-flip"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Button } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { InputGroup, InputGroupInput } from "@/components/troupe/input-group"
import { StickyNote } from "@/components/troupe/sticky-note"
import { cn } from "@/lib/utils"

export interface WallNote {
  id: string
  text: string
  by?: Agent | string
  tone?: string
  /** The group it hangs in, once the wall is sorted. */
  group?: string
}
export interface NoteWallProps extends Omit<React.ComponentProps<"section">, "title"> {
  title: string
  /** Who sorts. */
  agent: Agent
  /** Everything that hangs there. */
  notes: WallNote[]
  /** The groups the agent found, with a name and what they say together. */
  groups: { id: string; title: string; about?: string }[]
  /** All over the wall, or in groups. */
  sorted: boolean
  /** Called when they should be sorted, or mixed again. */
  onSortedChange: (sorted: boolean) => void
  /** Puts a note in another group. */
  onMove?: (id: string, group: string) => void
  /** Lets people add a note of their own. */
  onAdd?: (text: string) => void
  /** The agent is thinking about it. */
  busy?: boolean
}
/** Throw in everything, in any order. An agent hangs what belongs together side by side and names it. You can hang it elsewhere. */
export function NoteWall({ title, agent, notes, groups, sorted, onSortedChange, onMove, onAdd, busy, className, ...props }: NoteWallProps) {
  useAnnounce()
  const id = React.useId()
  const [text, setText] = React.useState("")
  const wall = useFlip<HTMLDivElement>(`${sorted}${notes.map((n) => n.id + (n.group ?? "")).join()}`)
  const note = (n: WallNote, i: number) => {
    const at = groups.findIndex((g) => g.id === n.group)
    const move = (by: number) => { const to = groups[at + by]; if (to && onMove) (onMove(n.id, to.id), announce(`Moved to ${to.title}`)) }
    return (
      <li key={n.id} data-flip={n.id} className="group/note relative min-w-0">
        <StickyNote by={n.by} tone={n.tone} tilt={sorted ? 0 : ((i * 37) % 7) - 3}>{n.text}</StickyNote>
        {sorted && onMove && <span className="absolute start-1.5 bottom-1.5 flex gap-0.5 bg-background opacity-0 transition-opacity group-focus-within/note:opacity-100 group-hover/note:opacity-100 pointer-coarse:opacity-100">{at > 0 && <IconButton label={`To ${groups[at - 1].title}`} size="icon-xs" onClick={() => move(-1)}><ArrowLeft className="rtl:rotate-180" /></IconButton>}{at < groups.length - 1 && <IconButton label={`To ${groups[at + 1].title}`} size="icon-xs" onClick={() => move(1)}><ArrowRight className="rtl:rotate-180" /></IconButton>}</span>}
      </li>
    )
  }
  return (
    <AgentScope agent={agent} state={busy ? "thinking" : "idle"} asChild>
      <section aria-labelledby={id} data-slot="note-wall" className={cn("wrap-anywhere @container min-w-0 text-sm", className)} {...props}>
        <header className="flex flex-wrap items-center gap-x-6 gap-y-4 pb-6">
          <h2 id={id} className="me-auto font-heading text-2xl leading-tight font-semibold">{title}</h2>
          {onAdd && <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) (onAdd(text.trim()), setText("")) }}><InputGroup className="w-64"><InputGroupInput aria-label="A new note" placeholder="Add a thought" value={text} maxLength={80} onChange={(e) => setText(e.target.value)} /><IconButton label="Hang it up" type="submit" size="icon-sm"><Plus /></IconButton></InputGroup></form>}
          <span className="flex items-center gap-3"><AgentAvatar agent={agent} state={busy ? "thinking" : "idle"} size={40} decorative /><Button variant={sorted ? "outline" : "agent"} loading={busy} onClick={() => onSortedChange(!sorted)}>{sorted ? <><Shuffle /> Mix them again</> : `Let ${agent.name} sort them`}</Button></span>
        </header>
        <div ref={wall} className="relative border-t border-border pt-6">
          {sorted ? (
            <div className="grid grid-cols-[minmax(0,1fr)] gap-6 @2xl:grid-flow-col @2xl:auto-cols-fr @2xl:grid-cols-none">
              {groups.map((g) => { const own = notes.filter((n) => n.group === g.id); return <section key={g.id} aria-label={g.title} className="min-w-0 border-t-2 border-foreground pt-3"><h3 className="tp-word font-heading text-lg leading-snug font-semibold">{g.title}</h3><p className="min-h-10 pb-4 text-quiet text-pretty">{g.about ?? `${own.length} notes`}</p><ul role="list" className="grid grid-cols-2 gap-2.5">{own.map(note)}</ul></section> })}
            </div>
          ) : <ul role="list" className="grid grid-cols-2 gap-4 px-1 @lg:grid-cols-3 @2xl:grid-cols-4 @4xl:grid-cols-6">{notes.map(note)}</ul>}
        </div>
      </section>
    </AgentScope>
  )
}
