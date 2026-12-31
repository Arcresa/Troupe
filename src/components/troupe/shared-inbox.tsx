"use client"

import * as React from "react"
import { Send, UserRound } from "lucide-react"
import type { Agent } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Avatar } from "@/components/troupe/avatar"
import { Button } from "@/components/troupe/button"
import { Confidence, type ConfidenceProps } from "@/components/troupe/confidence"
import { type ConversationItem, ConversationList } from "@/components/troupe/conversation-list"
import { DescriptionList, type Fact } from "@/components/troupe/description-list"
import { Label } from "@/components/troupe/label"
import { Marker } from "@/components/troupe/marker"
import { Shimmer } from "@/components/troupe/shimmer"
import { type Source } from "@/components/troupe/source-link"
import { Sources } from "@/components/troupe/sources"
import { Switch } from "@/components/troupe/switch"
import { Textarea } from "@/components/troupe/textarea"
import { cn } from "@/lib/utils"

export interface InboxMessage {
  id: string
  /** Who wrote it. The customer stands on one side, the house on the other. */
  from: "customer" | "agent" | "person"
  name: string
  agent?: Agent
  text: string
  when: string
}
export interface SharedInboxProps extends Omit<React.ComponentProps<"div">, "title"> {
  title?: string
  /** Every conversation, open ones first. */
  talks: ConversationItem[]
  value: string
  onValueChange: (id: string) => void
  /** The one who is asking. */
  customer: { name: string; facts: Fact[]; earlier?: { id: string; title: string; when: string }[] }
  /** What was written so far, the oldest first. */
  messages: InboxMessage[]
  /** The agent that helps with the answers. */
  agent: Agent
  /** What it would answer. Leave it out while it is still writing. */
  draft?: string
  /** Called while the answer is changed. */
  onDraftChange: (text: string) => void
  /** How sure it is, and where it looked. */
  sure?: ConfidenceProps
  /** Where the agent looked for its answer. */
  sources?: Source[]
  /** Sends the answer. */
  onSend: (text: string) => void
  /** The agent answers by itself in this conversation. */
  alone: boolean
  /** Called when the agent may answer by itself, or no longer. */
  onAloneChange: (alone: boolean) => void
}
/** Questions from outside, answered together: the agent writes, a person sends, and either can take over. */
export function SharedInbox({ title = "Inbox", talks, value, onValueChange, customer, messages, agent, draft, onDraftChange, sure, sources, onSend, alone, onAloneChange, className, ...props }: SharedInboxProps) {
  const id = React.useId()
  return (
    <div data-slot="shared-inbox" className={cn("wrap-anywhere @container flex min-h-full min-w-0 flex-col bg-background text-sm text-foreground", className)} {...props}>
      <h1 className="sr-only">{title}</h1>
      <div className="grid min-h-[44rem] flex-1 @3xl:grid-cols-[17rem_minmax(0,1fr)] @5xl:grid-cols-[17rem_minmax(0,1fr)_17rem]">
        <div className="min-h-0 border-border bg-muted @max-3xl:border-b @3xl:border-e"><ConversationList label={title} conversations={talks} value={value} onValueChange={onValueChange} className="h-full border-0 bg-transparent @max-3xl:max-h-64" /></div>
        <section aria-label={`Conversation with ${customer.name}`} className="grid min-w-0 grid-rows-[auto_minmax(0,1fr)_auto]">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3"><div className="flex min-w-0 items-center gap-3"><Avatar name={customer.name} size={36} decorative /><h2 className="truncate font-heading text-lg font-semibold">{customer.name}</h2></div><Label htmlFor={id} className="flex items-center gap-2.5 font-normal">{agent.name} answers alone<Switch id={id} checked={alone} onCheckedChange={onAloneChange} /></Label></header>
          <ol className="grid content-start gap-5 p-5 @3xl:p-7">
            {messages.map((m, i) => {
              const ours = m.from !== "customer"
              return (
                <React.Fragment key={m.id}>
                  {(!i || messages[i - 1].when.split(",")[0] !== m.when.split(",")[0]) && <li><Marker>{m.when.split(",")[0]}</Marker></li>}
                  <AgentScope agent={m.agent} asChild>
                    <li className={cn("grid max-w-[36rem] gap-1.5", ours && "justify-self-end")}>
                      <p className={cn("flex items-center gap-2 text-[13px] text-quiet", ours && "justify-end")}>{m.agent ? <AgentAvatar agent={m.agent} size={20} decorative /> : m.from === "person" && <UserRound aria-hidden className="size-3.5" />}{m.name}<span className="tabular-nums">{m.when.split(",")[1]}</span></p>
                      <p className={cn("rounded-lg px-4 py-2.5 whitespace-pre-line", !ours ? "border border-border bg-card" : m.agent ? "bg-agent-soft" : "bg-secondary")}>{m.text}</p>
                    </li>
                  </AgentScope>
                </React.Fragment>
              )
            })}
          </ol>
          <AgentScope agent={agent} state={draft === undefined ? "working" : "waiting"} asChild>
            <form onSubmit={(e) => (e.preventDefault(), draft?.trim() && onSend(draft))} className="grid gap-3 border-t border-border bg-muted p-5">
              <div className="flex items-center gap-2.5"><AgentAvatar agent={agent} size={28} state={draft === undefined ? "working" : "idle"} decorative />{draft === undefined ? <Shimmer>{`${agent.name} is writing an answer`}</Shimmer> : <p className="font-medium">{agent.name} would answer</p>}</div>
              {draft !== undefined && <>
                <Textarea aria-label="The answer" rows={4} value={draft} onChange={(e) => onDraftChange(e.target.value)} className="bg-background" />
                {sources && sources.length > 0 && <Sources sources={sources} />}
                <div className="flex flex-wrap items-center justify-between gap-3">{sure ? <Confidence {...sure} /> : <span />}<Button type="submit" disabled={!draft.trim()}><Send /> Send</Button></div>
              </>}
            </form>
          </AgentScope>
        </section>
        <aside aria-label={`About ${customer.name}`} className="grid content-start gap-7 border-border p-5 @max-5xl:hidden @5xl:border-s">
          <DescriptionList items={customer.facts} layout="above" />
          {customer.earlier && customer.earlier.length > 0 && <div className="grid gap-2"><h2 className="font-medium">Earlier</h2><ul role="list" className="grid gap-2.5">{customer.earlier.map((e) => <li key={e.id}><p>{e.title}</p><p className="text-[13px] text-quiet">{e.when}</p></li>)}</ul></div>}
        </aside>
      </div>
    </div>
  )
}
