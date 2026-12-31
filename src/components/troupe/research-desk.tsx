"use client"

import * as React from "react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { Composer, type ComposerProps } from "@/components/troupe/composer"
import { Confidence, type ConfidenceProps } from "@/components/troupe/confidence"
import { RichResponse } from "@/components/troupe/rich-response"
import { StateMark } from "@/components/troupe/state-mark"
import { Suggestions } from "@/components/troupe/suggestions"
import { cn } from "@/lib/utils"

export interface ResearchSource {
  id: string
  title: string
  /** Who published it, and when. */
  by: string
  url?: string
  /** Is it being read, was it used, was it left out? */
  state: "waiting" | "reading" | "used" | "left"
  /** Why it was left out, or what was taken from it. */
  note?: string
}
export interface ResearchDeskProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** What was asked. */
  question: string
  agent: Agent
  state: AgentState
  activity?: string
  /** What was looked at, in the order it was found. */
  sources: ResearchSource[]
  /** The report as Markdown. Formulas, diagrams and tables are drawn. */
  report: string
  /** What the report comes down to, in one or two sentences. */
  answer?: string
  /** How sure the agent is, and what would settle it. */
  sure?: ConfidenceProps
  /** Questions that follow from it. */
  next?: string[]
  /** Called with a further question. */
  onAsk: ComposerProps["onSubmit"]
}
const safeUrl = (url?: string) => (url && /^https?:\/\//i.test(url) ? url : undefined)
const LOOK: Record<ResearchSource["state"], AgentState> = { waiting: "idle", reading: "working", used: "done", left: "offline" }
const SAID = { waiting: "Not read yet", reading: "Being read", used: "Used", left: "Left out" }
/** One question, and everything on the way to its answer: what is being read, what was left out, and the report as it is written. */
export function ResearchDesk({ question, agent, state, activity, sources, report, answer, sure, next, onAsk, className, ...props }: ResearchDeskProps) {
  const used = sources.filter((s) => s.state === "used").length
  const busy = state !== "idle" && state !== "done"
  return (
    <AgentScope agent={agent} state={state} asChild>
      <div data-slot="research-desk" className={cn("wrap-anywhere @container flex min-h-full min-w-0 flex-col bg-background text-sm text-foreground", className)} {...props}>
        <header className="grid gap-5 border-b border-border px-5 py-7 @3xl:px-10 @3xl:py-10">
          <h1 className="max-w-[22ch] font-heading text-[clamp(2rem,5.5cqw,3.75rem)] leading-none font-medium text-balance">{question}</h1>
          <div className="flex items-center gap-3"><AgentAvatar agent={agent} state={state} size={36} decorative /><p>{agent.name}</p><AgentStateLabel state={state}>{activity}</AgentStateLabel></div>
        </header>
        <div className="grid flex-1 @4xl:grid-cols-[minmax(0,1fr)_21rem]">
          <article aria-label="The report" className="grid min-w-0 content-start gap-7 p-5 @3xl:p-10">
            {answer && <div className="grid gap-3 border-s-2 border-agent ps-5"><p className="max-w-[52ch] font-heading text-xl leading-snug font-medium text-pretty">{answer}</p>{sure && <Confidence {...sure} />}</div>}
            <RichResponse streaming={busy} className="max-w-[44rem]">{report}</RichResponse>
            <div className="grid max-w-[44rem] gap-3 border-t border-border pt-6">{next && !busy && <Suggestions label="Ask further" items={next} onSelect={(text) => onAsk({ text, files: [] })} />}<Composer agentName={agent.name} placeholder="Ask further" status={busy ? "streaming" : "ready"} onSubmit={onAsk} /></div>
          </article>
          <section aria-label="Sources" className="border-border bg-muted p-5 @max-4xl:border-t @3xl:p-7 @4xl:border-s">
            <h2 className="font-heading text-lg font-semibold">Sources</h2><p className="pb-3 text-quiet">{used} of {sources.length} used</p>
            <ol>{sources.map((s, i) => <li key={s.id} className={cn("grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3 border-t border-border py-3.5", s.state === "left" && "text-quiet")}><StateMark state={LOOK[s.state]} className="mt-0.5" /><div className="grid min-w-0 gap-0.5"><p className="font-medium text-pretty">{safeUrl(s.url) ? <a href={safeUrl(s.url)} className="hover:underline">{s.title}</a> : s.title}</p><p className="text-[13px] text-quiet">{s.by}</p><p className="pt-1 text-[13px]"><span className="sr-only">{i + 1}. {SAID[s.state]}. </span>{s.note ?? SAID[s.state]}</p></div></li>)}</ol>
          </section>
        </div>
      </div>
    </AgentScope>
  )
}
