"use client"

import * as React from "react"
import { useAnnounce } from "@/hooks/troupe/use-announce"
import { useAgentScope } from "@/components/troupe/agent-scope"
import { Button } from "@/components/troupe/button"
import { Label } from "@/components/troupe/label"
import { RadioCard } from "@/components/troupe/radio-card"
import { RadioGroup } from "@/components/troupe/radio-group"
import { Textarea } from "@/components/troupe/textarea"
import { Tide } from "@/components/troupe/tide"
import { cn } from "@/lib/utils"

export interface HandOverProps extends Omit<React.ComponentProps<"form">, "title" | "onSubmit"> {
  /** Why the agent stops here: "This needs a licensed engineer". */
  title: string
  reason?: React.ReactNode
  /** Who can take over, and how soon they answer. */
  people: { value: string; name: string; role?: string; reply?: string; away?: boolean }[]
  /** What the agent already knows. The person taking over gets it, so nobody has to explain twice. */
  summary: string
  onHandOver: (to: string, summary: string) => void
  /** Lets the agent carry on without a person. Leave it out when it must not. */
  onContinue?: () => void
  /** Set once it has been passed on. A receipt takes the form's place. */
  handedTo?: string | null
}
/** The agent has reached its limit and passes the work to a person, together with what it knows. */
export function HandOver({ title, reason, people, summary, onHandOver, onContinue, handedTo, className, ...props }: HandOverProps) {
  const id = React.useId()
  const say = useAnnounce()
  const { agent } = useAgentScope()
  const [to, setTo] = React.useState(people.find((p) => !p.away)?.value ?? "")
  const [text, setText] = React.useState(summary)
  const receipt = React.useRef<HTMLParagraphElement>(null)
  const done = !!handedTo
  const first = React.useRef(done)
  React.useEffect(() => {
    if (done && !first.current) receipt.current?.focus()
    else if (!done) say(`${agent?.name ?? "The agent"} needs a person. ${title}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])
  const told = done && <p ref={receipt} tabIndex={-1} data-slot="hand-over-receipt" className={cn("wrap-anywhere text-sm text-quiet outline-none", className)}>Passed to {people.find((p) => p.value === handedTo)?.name ?? handedTo}, with everything found so far.</p>
  return (
    <Tide of={done ? "passed" : "asking"}>
      {told || (
    <form aria-labelledby={id} data-slot="hand-over" onSubmit={(e) => (e.preventDefault(), to && onHandOver(to, text.trim()))} className={cn("relative grid min-w-0 gap-4 overflow-x-clip rounded-xl border border-agent-line bg-agent-soft p-5 text-sm", className)} {...props}>
      <header className="grid gap-1"><h4 id={id} className="font-heading text-lg font-semibold text-balance">{title}</h4>{reason && <div className="text-quiet">{reason}</div>}</header>
      <RadioGroup aria-label="Who should take over" value={to} onValueChange={setTo}>
        {people.map((p) => <RadioCard key={p.value} value={p.value} disabled={p.away} label={p.role ? `${p.name}, ${p.role}` : p.name} description={p.away ? "Away" : p.reply} className="bg-background data-[state=checked]:bg-background" />)}
      </RadioGroup>
      <div className="grid gap-1.5"><Label htmlFor={`${id}-s`} className="text-[length:inherit]">What they will be told</Label><Textarea id={`${id}-s`} value={text} onChange={(e) => setText(e.target.value)} /></div>
      <div className="flex flex-wrap gap-2"><Button type="submit" variant="agent" aria-disabled={!to}>{to ? `Pass it to ${people.find((p) => p.value === to)?.name}` : "Nobody is free"}</Button>{onContinue && <Button variant="outline" onClick={onContinue}>Carry on without</Button>}</div>
    </form>
      )}
    </Tide>
  )
}
