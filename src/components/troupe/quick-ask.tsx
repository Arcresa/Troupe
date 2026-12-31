"use client"

import * as React from "react"
import { ArrowUp, Square, X } from "lucide-react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Badge } from "@/components/troupe/badge"
import { Button, focusRing } from "@/components/troupe/button"
import { Disclosure, DisclosureContent } from "@/components/troupe/disclosure"
import { IconButton } from "@/components/troupe/icon-button"
import { Input } from "@/components/troupe/input"
import { cn } from "@/lib/utils"

export interface QuickAskProps extends Omit<React.ComponentProps<"form">, "onSubmit"> {
  agent: Agent
  state?: AgentState
  /** What it can see: "This sheet", "3 rooms marked". */
  about?: string
  placeholder?: string
  /** The words in the line. */
  value: string
  onValueChange: (value: string) => void
  /** Called with the question. */
  onAsk: (question: string) => void
  onStop?: () => void
  /** Clears the answer, and the line is empty again. */
  onClose: () => void
  /** Good first questions, while the line is empty. */
  ideas?: string[]
  /** The answer. It opens under the line, where the question was asked. */
  answer?: React.ReactNode
  /** What can be done with the answer. */
  actions?: React.ReactNode
}
/** One line that takes any question, wherever people are. The answer grows out of it, and it is one line again when you are done. */
export function QuickAsk({ agent, state = "idle", about, placeholder = "Ask or tell", value, onValueChange, onAsk, onStop, onClose, ideas = [], answer, actions, className, ...props }: QuickAskProps) {
  const box = React.useRef<HTMLInputElement>(null)
  const busy = state === "thinking" || state === "working" || state === "speaking"
  const open = !!answer || busy
  const shut = () => (onClose(), box.current?.focus())
  return (
    <AgentScope agent={agent} state={state} asChild>
      <form data-slot="quick-ask" onSubmit={(e) => (e.preventDefault(), !busy && value.trim() && onAsk(value.trim()))} onKeyDown={(e) => e.key === "Escape" && open && (e.stopPropagation(), shut())} className={cn("wrap-anywhere min-w-0 border border-border bg-popover text-sm text-popover-foreground shadow-float", busy && "tp-live", className)} {...props}>
        <div className="flex min-h-16 items-center gap-3 ps-3 pe-2.5">
          <AgentAvatar agent={agent} state={state} size={44} frame="none" decorative className="shrink-0" />
          {about && <Badge variant="agent" className="max-w-40 shrink-0 truncate max-sm:hidden">{about}</Badge>}
          <Input ref={box} aria-label={`Ask ${agent.name}${about ? ` about ${about.toLowerCase()}` : ""}`} placeholder={placeholder} value={value} readOnly={busy} onChange={(e) => onValueChange(e.target.value)} className="h-12 min-w-0 flex-1 border-0 bg-transparent px-1 font-heading text-lg font-medium focus-visible:outline-0" />
          {busy && onStop ? <IconButton label="Stop" variant="outline" onClick={onStop}><Square className="fill-current" /></IconButton> : open ? <IconButton label="Close the answer" onClick={shut}><X /></IconButton> : <IconButton label="Ask" type="submit" variant="agent" aria-disabled={!value.trim() || undefined}><ArrowUp /></IconButton>}
        </div>
        {!open && !value && ideas.length > 0 && <ul role="list" aria-label="Ideas" className="flex flex-wrap gap-x-1 border-t border-border p-1.5">{ideas.map((i) => <li key={i}><Button variant="bare" onClick={() => (onValueChange(i), onAsk(i))} className={cn("min-h-8 rounded-md px-2.5 text-quiet transition-colors hover:bg-accent hover:text-foreground", focusRing)}>{i}</Button></li>)}</ul>}
        <Disclosure open={open}>
          <DisclosureContent className="border-t border-border p-5"><div aria-live="polite" aria-busy={busy} className="min-w-0">{answer ?? <p className="tp-shimmer w-fit">Looking</p>}</div>{!busy && actions && <div className="mt-5 flex flex-wrap gap-2">{actions}</div>}</DisclosureContent>
        </Disclosure>
      </form>
    </AgentScope>
  )
}
