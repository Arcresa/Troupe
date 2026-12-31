"use client"

import * as React from "react"
import { Check, RotateCcw } from "lucide-react"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { Arrivals, useArrival } from "@/components/troupe/arrivals"
import { Button } from "@/components/troupe/button"
import { type Mentionable, MentionInput, MentionPicture } from "@/components/troupe/mention-input"
import { Shimmer } from "@/components/troupe/shimmer"
import { cn } from "@/lib/utils"

export interface ThreadComment { id: string; by: string; /** Written out: "Today, 14:20". */ time: string; text: string }
export interface CommentThreadProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** What it is about: "Stair 2". */
  title: string
  /** Everyone who may write or be called, agents included. */
  people: Mentionable[]
  comments: ThreadComment[]
  /** Someone who is writing right now. */
  writing?: string
  resolved?: boolean
  onReply: (reply: { text: string; mentions: string[] }) => void
  onResolvedChange?: (resolved: boolean) => void
}
/** Marks names that were called, so that a glance finds who is meant. */
function Words({ text, people }: { text: string; people: Mentionable[] }) {
  const names = people.map((p) => p.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).sort((a, b) => b.length - a.length)
  if (!names.length) return text
  return text.split(new RegExp(`(@(?:${names.join("|")}))(?![\\p{L}\\d])`, "u")).map((w, i) => (i % 2 ? <span key={i} className="bg-secondary px-1 font-medium">{w}</span> : w))
}
const Entry = ({ children }: { children: React.ReactNode }) => <li className={cn("grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 gap-y-0.5", useArrival())}>{children}</li>
/** A conversation about one place, between people and agents. Calling an agent by name gives it the question. */
export function CommentThread({ title, people, comments, writing, resolved, onReply, onResolvedChange, className, ...props }: CommentThreadProps) {
  useAnnounce()
  const id = React.useId()
  const who = (by: string): Mentionable => people.find((p) => p.id === by) ?? { id: by, name: by }
  return (
    <section aria-labelledby={id} data-slot="comment-thread" className={cn("wrap-anywhere grid min-w-0 gap-4 text-sm", className)} {...props}>
      <header className="flex min-h-8 items-center justify-between gap-3">
        <h4 id={id} className="min-w-0 font-semibold">{title}{resolved && <span className="ms-2 inline-flex items-center gap-1 font-medium text-success"><Check aria-hidden className="tp-stamp size-4" />Settled</span>}</h4>
        {onResolvedChange && <Button size="sm" variant="ghost" className="-me-2 shrink-0" onClick={() => (onResolvedChange(!resolved), announce(resolved ? "Open again" : "Settled"))}>{resolved ? <><RotateCcw /> Open again</> : <><Check /> Settle</>}</Button>}
      </header>
      <ol role="list" className="grid gap-4">
        <Arrivals>
          {comments.map((c) => {
            const p = who(c.by)
            return <Entry key={c.id}><span className="row-span-2"><MentionPicture who={p} /></span><p className="flex flex-wrap items-baseline gap-x-2"><span className="font-medium">{p.name}</span><span className="text-[13px] text-quiet">{c.time}</span></p><p className="max-w-[60ch] whitespace-pre-line"><Words text={c.text} people={people} /></p></Entry>
          })}
        </Arrivals>
        {writing && <li className="grid grid-cols-[1.75rem_minmax(0,1fr)] items-center gap-3 text-quiet"><MentionPicture who={who(writing)} /><Shimmer>{`${who(writing).name} is writing`}</Shimmer></li>}
      </ol>
      {!resolved && <MentionInput label={`Reply about ${title}`} people={people} onSubmit={(m) => (onReply(m), announce("Added"))} submitLabel="Reply" />}
    </section>
  )
}
