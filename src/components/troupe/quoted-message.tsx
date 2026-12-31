import * as React from "react"
import { X } from "lucide-react"
import type { Agent } from "@/lib/troupe/agent"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Button, focusRing } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { cn } from "@/lib/utils"

export interface QuotedMessageProps extends Omit<React.ComponentProps<"blockquote">, "children"> {
  /** What was said. Long words are cut after two lines. */
  text: string
  /** Who said it. An agent lends its colour. */
  agent?: Agent
  /** In place of the agent's name. */
  name?: string
  /** Goes back to where it was said. */
  onJump?: () => void
  /** Takes it out of an answer that is not sent yet. */
  onRemove?: () => void
}

/** The message that is being answered, above the answer. */
export function QuotedMessage({ text, agent, name = agent?.name ?? "You", onJump, onRemove, className, ...props }: QuotedMessageProps) {
  const words = <><span className="block font-medium text-agent-ink">{name}</span><span className="line-clamp-2 text-quiet">{text}</span></>
  return (
    <AgentScope agent={agent} asChild>
      <blockquote data-slot="quoted-message" className={cn("flex min-w-0 items-start gap-1 rounded-md border-s-[3px] border-agent-ink bg-muted text-sm", className)} {...props}>
        {onJump ? <Button variant="bare" title="Go to it" onClick={onJump} className={cn("min-w-0 flex-1 rounded-md px-3 py-2 text-start hover:underline hover:decoration-input hover:underline-offset-4", focusRing)}>{words}</Button> : <div className="min-w-0 flex-1 px-3 py-2">{words}</div>}
        {onRemove && <IconButton size="icon-xs" label="Don't quote this" onClick={onRemove} className="m-1.5"><X aria-hidden /></IconButton>}
      </blockquote>
    </AgentScope>
  )
}
