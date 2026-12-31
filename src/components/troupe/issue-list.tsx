"use client"

import * as React from "react"
import { ArrowLeft } from "lucide-react"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { Badge } from "@/components/troupe/badge"
import { Button, focusRing } from "@/components/troupe/button"
import { Segmented } from "@/components/troupe/segmented"
import { Textarea } from "@/components/troupe/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/troupe/select"
import { cn } from "@/lib/utils"

/** Named after the fields of a BCF topic, so issues can come from and go to BIM programs without a translation table. */
export interface Issue {
  guid: string
  title: string
  description?: string
  topic_type?: string
  topic_status: string
  priority?: string
  assigned_to?: string
  /** ISO date. */
  due_date?: string
  labels?: string[]
  /** A picture of the place: an image, a MassingModel or a drawing. Give it its own text alternative. */
  snapshot?: React.ReactNode
  comments?: { guid: string; author: string; date: string; comment: string }[]
}
export interface IssueListProps extends Omit<React.ComponentProps<"section">, "onChange"> {
  label?: string
  issues: Issue[]
  /** Which statuses there are, in order. */
  statuses?: string[]
  /** Which of them mean that nothing is left to do. */
  closed?: string[]
  /** People an issue can be given to. */
  people?: string[]
  onChange: (guid: string, change: Partial<Issue>) => void
  onComment?: (guid: string, comment: string) => void
  /** Today, for telling what is late. Defaults to the reader's clock. */
  today?: Date
}
const day = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00`)
const showDay = (iso: string) => day(iso).toLocaleDateString("en", { day: "numeric", month: "short" })
const RANK: Record<string, number> = { critical: 0, high: 1, medium: 2, normal: 2, low: 3 }

/** Open points between disciplines: what clashes, whose turn it is, and by when. Choose one to see its place and the discussion. */
export function IssueList({ label = "Issues", issues, statuses = ["Open", "In progress", "Closed"], closed = ["Closed"], people = [], onChange, onComment, today, className, ...props }: IssueListProps) {
  useAnnounce()
  const id = React.useId()
  const [filter, setFilter] = React.useState("open")
  const [at, setAt] = React.useState<string | null>(null)
  const [text, setText] = React.useState("")
  const head = React.useRef<HTMLHeadingElement>(null)
  const isClosed = (i: Issue) => closed.includes(i.topic_status)
  const now = today ?? new Date()
  const late = (i: Issue) => !!i.due_date && !isClosed(i) && day(i.due_date) < new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const shown = issues.filter((i) => filter === "all" || (filter === "late" ? late(i) : !isClosed(i))).sort((a, b) => (RANK[a.priority?.toLowerCase() ?? ""] ?? 2) - (RANK[b.priority?.toLowerCase() ?? ""] ?? 2) || (a.due_date ?? "9").localeCompare(b.due_date ?? "9"))
  const now_ = issues.find((i) => i.guid === at)
  const pick = (guid: string) => (setAt(guid), setText(""), requestAnimationFrame(() => head.current?.focus()))
  return (
    <section aria-label={label} data-slot="issue-list" className={cn("wrap-anywhere @container min-w-0 text-sm", className)} {...props}>
      <div className="grid min-w-0 gap-6 @3xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className={cn("grid min-w-0 content-start gap-3", now_ && "@max-3xl:hidden")}>
          <Segmented label={`Filter ${label.toLowerCase()}`} value={filter} onValueChange={setFilter} options={[{ value: "open", label: `Open ${issues.filter((i) => !isClosed(i)).length}` }, { value: "late", label: `Late ${issues.filter(late).length}` }, { value: "all", label: "All" }]} className="w-fit" />
          <ul role="list" className="grid border-t border-border">
            {shown.map((i) => (
              <li key={i.guid} className="border-b border-border">
                <Button variant="bare" id={`${id}${i.guid}`} aria-current={at === i.guid || undefined} onClick={() => pick(i.guid)} className={cn("grid w-full gap-1 px-2 py-3 text-start transition-colors duration-100 hover:bg-muted aria-[current]:bg-accent", focusRing, "focus-visible:-outline-offset-2")}>
                  <span className={cn("font-medium wrap-anywhere", isClosed(i) && "text-quiet line-through")}>{i.title}</span>
                  <span className="flex flex-wrap gap-x-3 gap-y-0.5 text-[13px] text-quiet"><span>{i.topic_status}</span>{i.priority && <span className={cn(RANK[i.priority.toLowerCase()] <= 1 && "font-medium text-alarm")}>{i.priority} priority</span>}{i.assigned_to && <span>{i.assigned_to}</span>}{i.due_date && <span className={cn(late(i) && "font-medium text-alarm")}>{late(i) ? "Late, was due" : "Due"} {showDay(i.due_date)}</span>}</span>
                </Button>
              </li>
            ))}
            {!shown.length && <li className="py-8 text-center text-quiet">{filter === "late" ? "Nothing is late." : "No open issues."}</li>}
          </ul>
        </div>
        {now_ ? (
          <article aria-labelledby={`${id}-t`} className="grid min-w-0 content-start gap-4">
            <Button size="sm" variant="ghost" onClick={() => { const from = at; setAt(null); requestAnimationFrame(() => document.getElementById(`${id}${from}`)?.focus()) }} className="w-fit @3xl:hidden"><ArrowLeft className="rtl:rotate-180" /> All issues</Button>
            <header className="grid gap-2"><h3 ref={head} tabIndex={-1} id={`${id}-t`} className="font-heading text-lg font-semibold wrap-anywhere outline-none">{now_.title}</h3>{(now_.topic_type || now_.labels?.length) && <p className="flex flex-wrap gap-1.5">{now_.topic_type && <Badge>{now_.topic_type}</Badge>}{now_.labels?.map((l) => <Badge key={l} variant="outline">{l}</Badge>)}</p>}</header>
            {now_.snapshot && <div className="max-w-md">{now_.snapshot}</div>}
            {now_.description && <p className="max-w-[68ch] wrap-anywhere">{now_.description}</p>}
            <div className="flex flex-wrap gap-3">
              <Select value={now_.topic_status} onValueChange={(v) => (onChange(now_.guid, { topic_status: v }), announce(`Status: ${v}`))}><SelectTrigger aria-label="Status" className="min-w-36"><SelectValue /></SelectTrigger><SelectContent>{[...new Set([...statuses, now_.topic_status])].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
              {people.length > 0 && <Select value={now_.assigned_to ?? ""} onValueChange={(v) => (onChange(now_.guid, { assigned_to: v }), announce(`Given to ${v}`))}><SelectTrigger aria-label="Given to" className="min-w-40"><SelectValue placeholder="Give it to someone" /></SelectTrigger><SelectContent>{[...new Set([...people, ...(now_.assigned_to ? [now_.assigned_to] : [])])].map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent></Select>}
            </div>
            {(now_.comments?.length || onComment) && (
              <div className="grid gap-3 border-t border-border pt-4">
                <h4 className="font-semibold">Discussion</h4>
                <ul role="list" className="grid gap-3">{now_.comments?.map((c) => <li key={c.guid} className="grid gap-0.5"><p className="text-quiet"><span className="font-medium text-foreground">{c.author}</span>, {showDay(c.date)}</p><p className="max-w-[68ch] wrap-anywhere">{c.comment}</p></li>)}</ul>
                {onComment && <form className="grid gap-2" onSubmit={(e) => (e.preventDefault(), text.trim() && (onComment(now_.guid, text.trim()), setText(""), announce("Added")))}><Textarea rows={2} aria-label="Write a comment" placeholder="Write a comment" value={text} onChange={(e) => setText(e.target.value)} /><Button size="sm" type="submit" aria-disabled={!text.trim()} className="w-fit">Add comment</Button></form>}
              </div>
            )}
          </article>
        ) : <p className="grid min-h-40 place-items-center border border-dashed border-border text-quiet @max-3xl:hidden">Choose an issue to see where it is.</p>}
      </div>
    </section>
  )
}
