"use client"

import * as React from "react"
import { Check, Quote } from "lucide-react"
import type { Agent } from "@/lib/troupe/agent"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Button } from "@/components/troupe/button"
import { Field } from "@/components/troupe/field"
import { IconButton } from "@/components/troupe/icon-button"
import { Input } from "@/components/troupe/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/troupe/popover"
import { Textarea } from "@/components/troupe/textarea"
import { cn } from "@/lib/utils"

export interface FilledField {
  id: string
  label: string
  value: string
  /** Where the agent has it from. */
  from?: { title: string; quote: string }
  /** What it is not sure about: "Two dates in the letter". Such a field wants a look. */
  doubt?: string
  /** Somebody looked at it or wrote it. */
  checked?: boolean
  /** For more than one line. */
  long?: boolean
  /** May stay empty. */
  optional?: boolean
}
export interface FilledFormProps extends Omit<React.ComponentProps<"form">, "title" | "onSubmit" | "onChange"> {
  /** "Request for a building permit". */
  title: string
  agent: Agent
  /** In the order of the form. */
  fields: FilledField[]
  /** Called with a new value. Whoever writes in a field has looked at it. */
  onValueChange: (id: string, value: string) => void
  /** Called when a field was looked at and is right. */
  onCheck: (id: string) => void
  /** The agent is still filling it in. */
  filling?: boolean
  /** Called once everything has been looked at. */
  onSubmit: () => void
  /** What the button does. */
  submitLabel?: string
}
/** A form an agent has filled in from what it knows. It says where each answer is from, and which ones you should look at. */
export function FilledForm({ title, agent, fields, onValueChange, onCheck, filling, onSubmit, submitLabel = "Send", className, ...props }: FilledFormProps) {
  useAnnounce()
  const id = React.useId()
  const open = fields.filter((f) => !f.checked && (f.doubt || (!f.value && !f.optional)))
  const done = fields.filter((f) => f.value).length
  const next = () => {
    const el = document.getElementById(`${id}-${open[0]?.id}`)?.querySelector<HTMLElement>("input, textarea")
    el?.focus()
    el?.scrollIntoView({ block: "nearest" })
  }
  return (
    <AgentScope agent={agent} state={filling ? "working" : open.length ? "waiting" : "done"} asChild>
      <form aria-labelledby={id} data-slot="filled-form" noValidate onSubmit={(e) => (e.preventDefault(), open.length || filling ? next() : onSubmit())} className={cn("wrap-anywhere @container min-w-0 text-sm", className)} {...props}>
        <div className="grid gap-7">
          <header className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-border pb-5"><AgentAvatar agent={agent} state={filling ? "working" : open.length ? "waiting" : "done"} size={56} decorative className="shrink-0" /><div className="grid min-w-48 flex-1 gap-1"><h2 id={id} className="font-heading text-2xl leading-tight font-semibold">{title}</h2><p role="status" className="text-quiet">{filling ? `${agent.name} is filling it in, ${done} of ${fields.length}` : open.length ? `${open.length} of ${fields.length} ${open.length === 1 ? "answer wants" : "answers want"} a look` : "Everything has been looked at"}</p></div>{!filling && open.length > 0 && <Button variant="outline" size="sm" onClick={next}>Show me</Button>}</header>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-5 @xl:grid-cols-2">
            {fields.map((f) => {
              const look = open.includes(f) && !filling
              return (
                <div key={f.id} id={`${id}-${f.id}`} className={cn("relative min-w-0", f.long && "@xl:col-span-2")}>
                  <Field label={f.label} hint={look ? (f.doubt ?? "The agent found nothing for this") : undefined}>
                    {(c) => {
                      const props = { ...c, value: f.value, readOnly: filling, onChange: (e: { target: { value: string } }) => onValueChange(f.id, e.target.value), className: cn("transition-colors duration-300", f.from || look || f.value ? "pe-20" : "", f.value && !f.checked && "bg-agent-soft", look && "border-warning border-2") }
                      return f.long ? <Textarea rows={3} {...props} /> : <Input {...props} />
                    }}
                  </Field>
                  <span className="absolute end-0 top-0 flex items-center gap-0.5">
                    {f.from && f.value && <Popover><PopoverTrigger asChild><IconButton label={`Where ${f.label.toLowerCase()} is from`} size="icon-xs"><Quote /></IconButton></PopoverTrigger><PopoverContent align="end" className="grid gap-2 text-sm"><p className="font-medium">{f.from.title}</p><p className="border-s-2 border-agent-line ps-3 text-quiet">“{f.from.quote}”</p></PopoverContent></Popover>}
                    {look && f.value ? <IconButton label={`${f.label} is right`} size="icon-xs" onClick={() => (announce(`${f.label} checked`), onCheck(f.id))}><Check /></IconButton> : f.checked && <span className="grid size-6 place-items-center text-success"><Check aria-hidden className="tp-land size-3.5" /><span className="sr-only">Checked</span></span>}
                  </span>
                </div>
              )
            })}
          </div>
          <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5"><p className="text-[13px] text-quiet">Coloured answers are {agent.name}'s. What you write is yours.</p><Button type="submit" aria-disabled={open.length > 0 || filling || undefined}>{submitLabel}</Button></footer>
        </div>
      </form>
    </AgentScope>
  )
}
