"use client"

import * as React from "react"
import { Search } from "lucide-react"
import { Badge } from "@/components/troupe/badge"
import { DataTable } from "@/components/troupe/data-table"
import { DropZone, type DropZoneProps } from "@/components/troupe/drop-zone"
import { InputGroup, InputGroupInput, InputGroupText } from "@/components/troupe/input-group"
import { KnowledgeMap } from "@/components/troupe/knowledge-map"
import { Switch } from "@/components/troupe/switch"
import { cn } from "@/lib/utils"

export interface LibrarySource {
  id: string
  title: string
  topic: string
  /** How much there is in it, from 0 to 1. */
  weight?: number
  /** Where it comes from: "Shared folder", "Website". */
  from: string
  /** When it was last read, in words. */
  read: string
  state: "fresh" | "old" | "broken" | "reading"
  /** Agents may use it. */
  on: boolean
  /** How often it was used this month. */
  used: number
}
export interface KnowledgeLibraryProps extends Omit<React.ComponentProps<"div">, "title"> {
  title?: string
  /** A sentence under the title. */
  intro?: string
  /** Everything there is to read. */
  sources: LibrarySource[]
  /** Called when a source is switched on or off for agents. */
  onUseChange: (id: string, on: boolean) => void
  /** Called with new files. */
  onFiles: DropZoneProps["onFiles"]
  /** Finds what an agent would find for a question, the best first. */
  find: (question: string) => { id: string; words: string }[]
  /** The question it starts with. */
  defaultQuestion?: string
}
const STATE = { fresh: ["success", "Up to date"], old: ["warning", "Changed since"], broken: ["destructive", "Can't be opened"], reading: ["neutral", "Being read"] } as const
/** What agents know: every source on one map, and a way to see what they would find for a question. */
export function KnowledgeLibrary({ title = "What agents know", intro, sources, onUseChange, onFiles, find, defaultQuestion = "", className, ...props }: KnowledgeLibraryProps) {
  const [q, setQ] = React.useState(defaultQuestion)
  const found = q.trim() ? find(q) : []
  const by = new Map(sources.map((s) => [s.id, s]))
  return (
    <div data-slot="knowledge-library" className={cn("wrap-anywhere @container flex min-h-full min-w-0 flex-col bg-background text-sm text-foreground", className)} {...props}>
      <div className="grid border-b border-border @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <div className="grid content-start gap-7 p-5 @3xl:p-9">
          <div className="grid gap-2"><h1 className="font-heading text-4xl font-medium text-balance @3xl:text-5xl">{title}</h1>{intro && <p className="max-w-[46ch] text-base text-quiet">{intro}</p>}</div>
          <div className="grid gap-4">
            <InputGroup><InputGroupText aria-hidden><Search /></InputGroupText><InputGroupInput type="search" aria-label="Try a question" placeholder="Try a question" value={q} onChange={(e) => setQ(e.target.value)} /></InputGroup>
            <div role="status" className="grid gap-3">{q.trim() && !found.length ? <p className="text-quiet">An agent would find nothing for this.</p> : found.length > 0 && <><p className="text-quiet">An agent would read</p><ol className="grid gap-3">{found.map((f, i) => <li key={f.id} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-2 border-t border-border pt-3"><span className="text-quiet tabular-nums">{i + 1}</span><div className="grid gap-1"><p className="font-medium">{by.get(f.id)?.title}</p><p className="text-pretty text-quiet">“{f.words}”</p></div></li>)}</ol></>}</div>
          </div>
        </div>
        <div className="border-border bg-muted p-5 @max-4xl:border-t @4xl:border-s"><KnowledgeMap label={`${title}, as a map`} sources={sources.filter((s) => s.on)} used={found.map((f) => f.id)} /></div>
      </div>
      <div className="grid gap-6 p-5 @3xl:p-9">
        <DataTable label="Sources" rows={sources} rowId={(s) => s.id} rowLabel={(s) => s.title} defaultSort={{ key: "used", down: true }} columns={[
          { key: "title", header: "Source", className: "min-w-52", sort: (s) => s.title, cell: (s) => <span><span className="block font-medium">{s.title}</span><span className="text-[13px] text-quiet">{s.from}</span></span> },
          { key: "topic", header: "About", wide: true, sort: (s) => s.topic, cell: (s) => s.topic },
          { key: "state", header: "State", sort: (s) => s.state, cell: (s) => <Badge variant={STATE[s.state][0]}>{STATE[s.state][1]}</Badge> },
          { key: "read", header: "Last read", wide: true, cell: (s) => <span className="text-quiet">{s.read}</span> },
          { key: "used", header: "Used", align: "end", wide: true, sort: (s) => s.used, cell: (s) => s.used },
          { key: "on", header: "In use", align: "end", cell: (s) => <Switch aria-label={`Agents may use ${s.title}`} checked={s.on} onCheckedChange={(on) => onUseChange(s.id, on)} /> },
        ]} />
        <DropZone onFiles={onFiles} hint="PDF, Word, Excel or a drawing" />
      </div>
    </div>
  )
}
