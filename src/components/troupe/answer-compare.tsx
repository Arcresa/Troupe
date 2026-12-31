"use client"

import * as React from "react"
import { RadioGroup as R } from "radix-ui"
import type { Agent } from "@/lib/troupe/agent"
import { focusRing } from "@/components/troupe/button"
import { AgentIdentity } from "@/components/troupe/agent-identity"
import { AgentScope } from "@/components/troupe/agent-scope"
import { cn } from "@/lib/utils"

export interface ComparedAnswer {
  id: string
  /** Who wrote it. Leave it out for a blind test, and give it after the vote. */
  agent?: Agent
  /** Said in place of the name while it is hidden: "Answer A". */
  name: string
  content: React.ReactNode
  /** Small facts: time, price, sources. */
  facts?: string[]
}
export interface AnswerCompareProps extends Omit<React.ComponentProps<"section">, "onChange" | "dir"> {
  /** The question both of them answered. */
  question: string
  /** Two or three. The first stands on the left. */
  answers: ComparedAnswer[]
  /** The id of the better one, "both", "neither" or empty. */
  value?: string
  onValueChange?: (value: string) => void
  /** Lets people say that both are good, or neither. */
  undecided?: boolean
}

/** Two or three answers to one question, side by side, and a vote. Names can stay hidden until it is cast. */
export function AnswerCompare({ question, answers, value = "", onValueChange, undecided = true, className, ...props }: AnswerCompareProps) {
  const choice = "inline-flex min-h-9 items-center gap-2 rounded-md border border-input px-3 text-sm font-medium transition-colors hover:bg-muted data-[state=checked]:border-foreground data-[state=checked]:bg-foreground data-[state=checked]:text-background"
  const vote = (id: string, text: string, wide?: boolean) => <R.Item key={id} value={id} className={cn("tp-press group/vote", choice, wide && "w-full justify-center", focusRing)}><span aria-hidden className="size-2.5 border border-current group-data-[state=checked]/vote:bg-current" />{text}</R.Item>
  const body = (
    <>
      <div className="grid gap-3 @2xl:auto-cols-fr @2xl:grid-flow-col">
        {answers.map((a) => (
          <AgentScope key={a.id} agent={a.agent} asChild>
            <article aria-label={a.agent?.name ?? a.name} className={cn("grid min-w-0 grid-rows-[auto_1fr_auto] gap-3 rounded-lg border border-border p-4", value === a.id && "tp-frame")}>
              <header className="flex min-h-9 items-center">{a.agent ? <AgentIdentity agent={a.agent} size="sm" showState={false} className="tp-arrive" /> : <h4 className="font-heading font-semibold">{a.name}</h4>}</header>
              <div className="min-w-0 text-sm text-pretty">{a.content}</div>
              <footer className="grid gap-3">{!!a.facts?.length && <p className="flex flex-wrap gap-x-4 text-[13px] text-quiet tabular-nums">{a.facts.map((f) => <span key={f}>{f}</span>)}</p>}{onValueChange && vote(a.id, `${a.agent?.name ?? a.name} is better`, true)}</footer>
            </article>
          </AgentScope>
        ))}
      </div>
      {onValueChange && undecided && <div className="mt-3 flex flex-wrap justify-center gap-2">{vote("both", answers.length > 2 ? "All are good" : "Both are good")}{vote("neither", answers.length > 2 ? "None is good" : "Neither is good")}</div>}
    </>
  )
  return (
    <section aria-label={question} data-slot="answer-compare" className={cn("@container min-w-0", className)} {...props}>
      <h3 className="mb-4 max-w-prose font-heading text-lg font-semibold text-balance">{question}</h3>
      {onValueChange ? <R.Root aria-label="Which answer is better?" value={value} onValueChange={onValueChange}>{body}</R.Root> : body}
    </section>
  )
}
