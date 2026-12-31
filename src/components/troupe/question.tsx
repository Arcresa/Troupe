"use client"

import * as React from "react"
import { useAnnounce } from "@/hooks/troupe/use-announce"
import { AgentCard } from "@/components/troupe/agent-card"
import { useAgentScope } from "@/components/troupe/agent-scope"
import { Button } from "@/components/troupe/button"
import { Checkbox } from "@/components/troupe/checkbox"
import { Label } from "@/components/troupe/label"
import { RadioCard } from "@/components/troupe/radio-card"
import { RadioGroup } from "@/components/troupe/radio-group"
import { Input } from "@/components/troupe/input"
import { Tide } from "@/components/troupe/tide"
import { cn } from "@/lib/utils"

export interface QuestionProps extends Omit<React.ComponentProps<"form">, "onSubmit" | "title"> {
  question: string
  options: { value: string; label: string; description?: string }[]
  multiple?: boolean
  /** Offer a free-text answer as well. */
  other?: boolean
  answer?: string[] | null
  onAnswer: (values: string[]) => void
  onSkip?: () => void
}

/** The agent needs to know something before it goes on. A short form, not another chat turn. */
export function Question({ question, options, multiple, other, answer, onAnswer, onSkip, className, ...props }: QuestionProps) {
  const { agent } = useAgentScope()
  const announce = useAnnounce()
  const [picked, setPicked] = React.useState<string[]>([])
  const [custom, setCustom] = React.useState("")
  const id = React.useId()
  React.useEffect(() => {
    if (!answer) announce(`${agent?.name ?? "The agent"} has a question. ${question}`)
  }, [answer, question, agent?.name, announce])

  const receipt = answer && (
      <p data-slot="question-receipt" className={cn("wrap-anywhere text-sm text-quiet", className)}>
        {question} <span className="font-medium text-foreground">{answer.map((v) => options.find((o) => o.value === v)?.label ?? v).join(", ") || "Skipped"}</span>
      </p>
  )
  const values = [...picked, ...(custom.trim() ? [custom.trim()] : [])]
  return (
    <Tide of={answer ? "answered" : "asking"}>
      {receipt || (
    <AgentCard>
      <form data-slot="question" aria-labelledby={id} onSubmit={(e) => (e.preventDefault(), values.length && onAnswer(multiple ? values : values.slice(-1)))} className={cn("relative grid gap-3 overflow-x-clip p-5", className)} {...props}>
        <h4 id={id} className="text-[15px] font-semibold text-balance">{question}</h4>
        {multiple ? (
          <div role="group" aria-labelledby={id} className="grid gap-2">
            {options.map((o) => (
              <Label key={o.value} className="flex items-start gap-3 rounded-lg border border-border bg-background p-3.5 font-normal transition-colors duration-150 hover:border-input/70 has-data-[state=checked]:border-foreground">
                <Checkbox checked={picked.includes(o.value)} onCheckedChange={(on) => setPicked(on ? [...picked, o.value] : picked.filter((v) => v !== o.value))} />
                <span className="grid gap-0.5"><span className="font-medium">{o.label}</span>{o.description && <span className="text-quiet">{o.description}</span>}</span>
              </Label>
            ))}
          </div>
        ) : (
          <RadioGroup aria-labelledby={id} value={picked[0] ?? ""} onValueChange={(v) => (setPicked([v]), setCustom(""))}>
            {options.map((o) => <RadioCard key={o.value} className="bg-background data-[state=checked]:bg-background" value={o.value} label={o.label} description={o.description} />)}
          </RadioGroup>
        )}
        {other && <Input aria-label="Another answer" placeholder="Another answer" value={custom} onChange={(e) => (setCustom(e.target.value), !multiple && setPicked([]))} />}
        <div className="flex gap-2">
          <Button type="submit" variant="agent" aria-disabled={!values.length}>Answer</Button>
          {onSkip && <Button variant="ghost" onClick={onSkip}>Let {agent?.name ?? "the agent"} decide</Button>}
        </div>
      </form>
    </AgentCard>
      )}
    </Tide>
  )
}
