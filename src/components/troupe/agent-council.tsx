"use client"

import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Button } from "@/components/troupe/button"
import { Segmented } from "@/components/troupe/segmented"
import { Stamp } from "@/components/troupe/stamp"
import { type Vote, VoteTally } from "@/components/troupe/vote-tally"
import { cn } from "@/lib/utils"

export interface CouncilRound {
  id: string
  /** "On their own", "After hearing each other". */
  title: string
  votes: Vote[]
  /** What was said to whom, in this round. */
  said?: { id: string; by: Agent; to?: Agent; text: string }[]
}
export interface AgentCouncilProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** What has to be decided. */
  question: string
  /** What can be chosen. */
  options: { id: string; label: string }[]
  /** One after another: before and after they heard each other. */
  rounds: CouncilRound[]
  /** Which round is shown. */
  value: string
  onValueChange: (id: string) => void
  /** What you decided. */
  decision?: string | null
  /** The last word is yours. Called with nothing when it is open again. */
  onDecide: (option: string | null) => void
}
/** Several agents who do not agree, on purpose. They say why, hear each other, may change their minds, and you decide. */
export function AgentCouncil({ question, options, rounds, value, onValueChange, decision, onDecide, className, ...props }: AgentCouncilProps) {
  const id = React.useId()
  const round = rounds.find((r) => r.id === value) ?? rounds[0]
  const chosen = options.find((o) => o.id === decision)
  const against = chosen ? round.votes.filter((v) => v.for && v.for !== chosen.id) : []
  return (
    <section aria-labelledby={id} data-slot="agent-council" className={cn("wrap-anywhere @container min-w-0 text-sm", className)} {...props}>
      <div className="grid gap-8">
        <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5"><h2 id={id} className="max-w-[18ch] font-heading text-4xl leading-[1.05] font-semibold text-balance">{question}</h2>{rounds.length > 1 && <Segmented label="Round" value={round.id} onValueChange={onValueChange} options={rounds.map((r) => ({ value: r.id, label: r.title }))} />}</header>
        <div className={cn("grid grid-cols-[minmax(0,1fr)] gap-10", !!round.said?.length && "@4xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]")}>
          <VoteTally label={question} options={options} votes={round.votes} className="self-start" />
          {round.said && round.said.length > 0 && (
            <div className="grid content-start gap-4"><h3 className="font-medium">What changed minds</h3><ul key={round.id} role="list" className="grid gap-5">{round.said.map((s, i) => (
              <AgentScope key={s.id} agent={s.by} asChild><li className="tp-cascade grid grid-cols-[2rem_minmax(0,1fr)] gap-3" style={{ "--i": i } as React.CSSProperties}><AgentAvatar agent={s.by} size={32} decorative /><div className="grid gap-1"><p className="text-[13px] text-quiet"><span className="font-medium text-foreground">{s.by.name}</span>{s.to && ` to ${s.to.name}`}</p><p className="bg-agent-soft px-3 py-2.5 text-pretty">{s.text}</p></div></li></AgentScope>
            ))}</ul></div>
          )}
        </div>
        <footer className="grid gap-4 border-t-2 border-foreground pt-6">
          {chosen ? (
            <div role="status" className="flex flex-wrap items-center gap-x-8 gap-y-4"><Stamp kind="good" className="tp-stamp">{chosen.label}</Stamp><p className="min-w-52 flex-1 text-quiet text-pretty">Your decision. {against.length ? `${against.map((v) => v.agent.name).join(" and ")} saw it differently, and that is kept with it.` : "Nobody was against it."}</p><Button variant="outline" onClick={() => onDecide(null)}>Open it again</Button></div>
          ) : <div className="flex flex-wrap items-center gap-3"><p className="me-auto font-heading text-lg font-semibold">You have the last word</p>{options.map((o) => <Button key={o.id} variant="outline" onClick={() => onDecide(o.id)}>{o.label}</Button>)}</div>}
        </footer>
      </div>
    </section>
  )
}
