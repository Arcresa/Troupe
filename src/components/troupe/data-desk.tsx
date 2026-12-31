"use client"

import * as React from "react"
import { Pin, PinOff } from "lucide-react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentMessage } from "@/components/troupe/agent-message"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Composer, type ComposerProps } from "@/components/troupe/composer"
import { DataProfile, type DataProfileProps } from "@/components/troupe/data-profile"
import { IconButton } from "@/components/troupe/icon-button"
import { Segmented } from "@/components/troupe/segmented"
import { SheetPreview, type SheetPreviewProps } from "@/components/troupe/sheet-preview"
import { Suggestions } from "@/components/troupe/suggestions"
import { UserMessage } from "@/components/troupe/user-message"
import { cn } from "@/lib/utils"

export interface DataAnswer {
  id: string
  question: string
  /** In words. */
  answer: React.ReactNode
  /** A chart or a table that belongs to it. */
  picture?: React.ReactNode
  state?: AgentState
}
export interface DataDeskProps extends Omit<React.ComponentProps<"div">, "title"> {
  agent: Agent
  /** The file that is asked about. */
  sheet: SheetPreviewProps
  /** What is in each column. */
  columns?: DataProfileProps
  /** Questions and their answers, the oldest first. */
  answers: DataAnswer[]
  /** Answers that stay above the sheet. */
  pinned: string[]
  /** Called with the answers that should stay above the sheet. */
  onPinnedChange: (ids: string[]) => void
  /** Called with a new question. */
  onAsk: ComposerProps["onSubmit"]
  /** Questions that could come next. */
  suggestions?: string[]
}
/** A table and somebody who can read it: ask in words, get a chart, and keep the ones that matter. */
export function DataDesk({ agent, sheet, columns, answers, pinned, onPinnedChange, onAsk, suggestions, className, ...props }: DataDeskProps) {
  const [view, setView] = React.useState("rows")
  const kept = answers.filter((a) => pinned.includes(a.id))
  const pin = (id: string) => onPinnedChange(pinned.includes(id) ? pinned.filter((p) => p !== id) : [...pinned, id])
  return (
    <div data-slot="data-desk" className={cn("wrap-anywhere @container flex min-h-full min-w-0 flex-col bg-background text-sm text-foreground", className)} {...props}>
      <div className="grid flex-1 @4xl:grid-cols-[minmax(0,1fr)_21rem] @6xl:grid-cols-[minmax(0,1fr)_25rem]">
        <div className="grid min-w-0 content-start gap-6 p-5 @3xl:p-7">
          <header className="flex flex-wrap items-center justify-between gap-3"><h1 className="font-heading text-3xl font-medium">{sheet.name.replace(/\.\w+$/, "")}</h1>{columns && <Segmented label="Look at" value={view} onValueChange={setView} options={[{ value: "rows", label: "Rows" }, { value: "columns", label: "Columns" }]} />}</header>
          {kept.length > 0 && <ul role="list" aria-label="Kept" className="grid gap-px border border-border bg-border @2xl:grid-cols-2">{kept.map((k) => <li key={k.id} className="tp-word grid content-start gap-4 bg-background p-5 last:odd:col-span-full"><div className="flex items-start justify-between gap-3"><h2 className="font-medium text-pretty">{k.question}</h2><IconButton label={`Put away: ${k.question}`} onClick={() => pin(k.id)}><PinOff /></IconButton></div>{k.picture ?? <div className="text-base">{k.answer}</div>}</li>)}</ul>}
          {view === "columns" && columns ? <DataProfile {...columns} /> : <SheetPreview {...sheet} />}
        </div>
        <AgentScope agent={agent} asChild>
          <section aria-label={`Ask ${agent.name}`} className="grid min-h-[36rem] grid-rows-[minmax(0,1fr)_auto] border-border bg-muted @max-4xl:border-t @4xl:border-s">
            <ol className="grid content-start gap-7 p-5">{answers.map((a) => <li key={a.id} className="grid gap-4"><UserMessage className="[--tint:var(--background)]">{a.question}</UserMessage><AgentMessage agent={agent} state={a.state ?? "done"}><div className="grid min-w-0 gap-4"><div>{a.answer}</div>{a.picture && <div className="grid gap-2 rounded-lg border border-border bg-background p-4">{a.picture}<IconButton label={pinned.includes(a.id) ? "Put it away" : "Keep it on the page"} aria-pressed={pinned.includes(a.id)} onClick={() => pin(a.id)} className="justify-self-end aria-pressed:text-agent">{pinned.includes(a.id) ? <PinOff /> : <Pin />}</IconButton></div>}</div></AgentMessage></li>)}</ol>
            <div className="grid gap-3 border-t border-border p-4">{suggestions && <Suggestions items={suggestions} onSelect={(text) => onAsk({ text, files: [] })} />}<Composer agentName={agent.name} placeholder="Ask about this table" onSubmit={onAsk} /></div>
          </section>
        </AgentScope>
      </div>
    </div>
  )
}
