"use client"

import * as React from "react"
import { RotateCcw } from "lucide-react"
import type { Agent } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Button } from "@/components/troupe/button"
import { Roll } from "@/components/troupe/roll"
import { ScrubNumber } from "@/components/troupe/scrub-number"
import { cn } from "@/lib/utils"

export interface AnswerNumber {
  id: string
  /** What it is: "Height". */
  label: string
  min: number
  max: number
  step?: number
  format?: (value: number) => string
}
export interface LiveAnswerProps extends Omit<React.ComponentProps<"section">, "onChange" | "results"> {
  agent: Agent
  /** What was asked. */
  question: string
  /** The answer. `{height}` is a number people can pull, `{=area}` is a result that follows. */
  text: string
  /** The numbers that can be pulled. */
  numbers: AnswerNumber[]
  /** Where the numbers stand now, by id. */
  values: Record<string, number>
  /** Called while a number is pulled. */
  onValuesChange: (values: Record<string, number>) => void
  /** What was answered first. Gives a way back. */
  first: Record<string, number>
  /** What follows from the numbers, already written out. */
  results: Record<string, string>
  /** Keeps this version. */
  onKeep?: () => void
  /** A picture or a chart that follows as well. */
  children?: React.ReactNode
}
/** An answer that can be turned. Pull a number in the sentence, and everything that depends on it follows at once, without asking again. */
export function LiveAnswer({ agent, question, text, numbers, values, onValuesChange, first, results, onKeep, children, className, ...props }: LiveAnswerProps) {
  const id = React.useId()
  const moved = numbers.filter((n) => values[n.id] !== first[n.id])
  return (
    <AgentScope agent={agent} state="idle" asChild>
      <section aria-labelledby={id} data-slot="live-answer" className={cn("wrap-anywhere @container min-w-0 text-sm", className)} {...props}>
        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-8 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] @3xl:gap-12">
          <div className="grid gap-6">
            <h2 id={id} className="flex items-center gap-3 text-base text-quiet"><AgentAvatar agent={agent} size={36} decorative className="shrink-0" />{question}</h2>
            <p className="font-heading text-[clamp(1.5rem,4.4cqw,2.25rem)] leading-[1.42] font-medium text-pretty">
              {text.split(/(\{=?\w+\})/).map((part, i) => {
                const [, out, key] = /^\{(=?)(\w+)\}$/.exec(part) ?? []
                if (!key) return part
                if (out) return <strong key={i} className="font-semibold tabular-nums"><Roll>{results[key] ?? ""}</Roll></strong>
                const n = numbers.find((x) => x.id === key)
                return n ? <ScrubNumber key={i} label={n.label} min={n.min} max={n.max} step={n.step} format={n.format} value={values[key]} onValueChange={(v) => onValuesChange({ ...values, [key]: v })} /> : part
              })}
            </p>
            <div className="flex min-h-10 flex-wrap items-center gap-2">
              {moved.length ? <><Button variant="outline" size="sm" onClick={() => onValuesChange(first)}><RotateCcw /> As it was answered</Button>{onKeep && <Button variant="agent" size="sm" onClick={onKeep}>Keep this version</Button>}<p role="status" className="ms-1 text-[13px] text-quiet">You changed {moved.map((n) => n.label.toLowerCase()).join(" and ")}</p></> : <p className="text-[13px] text-quiet">Pull a coloured number to the left or right.</p>}
            </div>
          </div>
          {children && <div className="min-w-0">{children}</div>}
        </div>
      </section>
    </AgentScope>
  )
}
