"use client"

import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { announce } from "@/hooks/troupe/use-announce"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Badge } from "@/components/troupe/badge"
import { Button } from "@/components/troupe/button"
import { type EvalCase, EvalMatrix, type EvalOutcome } from "@/components/troupe/eval-matrix"
import { StateMark } from "@/components/troupe/state-mark"
import { cn } from "@/lib/utils"

export interface EvalAnswer { question: string; expected: string; answer: string; /** Why it was judged that way. */ judged?: string; picture?: React.ReactNode }
export interface AgentEvaluationProps extends Omit<React.ComponentProps<"div">, "results" | "title"> {
  agent: Agent
  title: string
  intro?: string
  cases: EvalCase[]
  versions: { id: string; name: string; note?: string }[]
  results: Record<string, Record<string, EvalOutcome | undefined>>
  /** What was asked and answered, for one square of the table. */
  answerFor: (caseId: string, versionId: string) => EvalAnswer | undefined
  /** The version at work now. */
  inUse: string
  onUse: (versionId: string) => void
}
const WORD = { pass: "Right", fail: "Wrong", unsure: "Not sure" }
/** Is the new version better? The same questions for every version, each answer one press away, and a button to put the better one to work. */
export function AgentEvaluation({ agent, title, intro, cases, versions, results, answerFor, inUse, onUse, className, ...props }: AgentEvaluationProps) {
  const newest = versions.at(-1)!
  const [at, setAt] = React.useState<{ caseId: string; versionId: string }>(() => {
    // Start with something that went wrong in the newest version: that is what people come for.
    const c = cases.find((x) => results[x.id]?.[newest.id] === "fail") ?? cases[0]
    return { caseId: c.id, versionId: newest.id }
  })
  const now = answerFor(at.caseId, at.versionId)
  const outcome = results[at.caseId]?.[at.versionId]
  const version = versions.find((v) => v.id === at.versionId)!
  return (
    <AgentScope agent={agent} data-slot="agent-evaluation" className={cn("wrap-anywhere @container min-w-0 bg-background text-sm text-foreground", className)} {...props}>
      <header className="flex flex-wrap items-center gap-x-6 gap-y-4 border-b border-border p-6 @3xl:px-10">
        <AgentAvatar agent={agent} size={88} decorative />
        <div className="grid min-w-0 flex-[1_1_18rem] gap-1"><h1 className="font-heading text-3xl font-semibold text-balance">{title}</h1>{intro && <p className="max-w-[62ch] text-quiet">{intro}</p>}</div>
        {newest.id === inUse ? <Badge variant="success">{newest.name} is at work</Badge> : <Button variant="agent" size="lg" onClick={() => (onUse(newest.id), announce(`${newest.name} is at work`))}>Put {newest.name} to work</Button>}
      </header>
      <div className="grid @4xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="min-w-0 p-6 @3xl:p-10"><EvalMatrix label={title} cases={cases} versions={versions} results={results} value={at} onSelect={setAt} /></div>
        <section aria-label="The answer" className="min-w-0 border-border bg-muted p-6 @max-4xl:border-t @3xl:p-10 @4xl:border-s">
          <div key={at.caseId + at.versionId} className="tp-turn sticky top-6 grid gap-5" data-state="active">
            <div className="grid gap-1"><p className="text-quiet">{version.name}</p><h2 className="font-heading text-xl font-semibold">{cases.find((c) => c.id === at.caseId)?.title}</h2>{outcome && <p className="flex items-center gap-2 font-medium"><StateMark state={outcome === "pass" ? "done" : outcome === "fail" ? "error" : "waiting"} />{WORD[outcome]}</p>}</div>
            {now ? <>
              {now.picture && <div className="border border-border bg-card">{now.picture}</div>}
              <dl className="grid overflow-hidden rounded-lg border border-border bg-card">{([["Asked", now.question], ["Should say", now.expected], ["Said", now.answer]] as const).map(([k, v]) => <div key={k} className="grid gap-1 border-border px-4 py-3.5 not-first:border-t @xl:grid-cols-[6rem_minmax(0,1fr)]"><dt className="text-quiet">{k}</dt><dd className={cn(k === "Said" && "font-medium")}>{v}</dd></div>)}</dl>
              {now.judged && <p className="text-quiet">{now.judged}</p>}
            </> : <p className="text-quiet">This answer was not kept.</p>}
          </div>
        </section>
      </div>
    </AgentScope>
  )
}
