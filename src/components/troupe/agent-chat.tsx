"use client"

import * as React from "react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { Button } from "@/components/troupe/button"
import { Composer, type ComposerProps } from "@/components/troupe/composer"
import { Suggestions } from "@/components/troupe/suggestions"
import { Conversation } from "@/components/troupe/conversation"
import { AgentMessage } from "@/components/troupe/agent-message"
import { MessageActions } from "@/components/troupe/message-actions"
import { UserMessage } from "@/components/troupe/user-message"
import { type MessagePart, MessageParts, type MessagePartsProps } from "@/components/troupe/message-parts"
import { EmptyState } from "@/components/troupe/empty-state"
import { Notice } from "@/components/troupe/notice"
import { cn } from "@/lib/utils"

/** Matches UIMessage from the AI SDK. `agentId` lets several agents share one thread. */
export interface ChatMessage {
  id: string
  role: "user" | "assistant" | "system"
  parts: readonly MessagePart[]
  agentId?: string
}

export interface AgentChatProps extends Omit<React.ComponentProps<"div">, "onSubmit"> {
  agent: Agent
  /** Everyone who may speak in this thread. */
  agents?: Agent[]
  messages: readonly ChatMessage[]
  status: "submitted" | "streaming" | "ready" | "error"
  onSend: ComposerProps["onSubmit"]
  onStop?: () => void
  onRetry?: () => void
  onApproval?: MessagePartsProps["onApproval"]
  tools?: MessagePartsProps["tools"]
  suggestions?: string[]
  greeting?: string
  /** What went wrong, in the words of someone who can help. */
  error?: string
  composer?: Partial<ComposerProps>
}

/** What a turn is doing, read from its last part. */
export function stateOfTurn(parts: readonly MessagePart[], status: AgentChatProps["status"], last: boolean): AgentState {
  if (parts.some((p) => p.state === "approval-requested" && !p.approval?.isAutomatic)) return "waiting"
  if (!last || status === "ready") return "idle"
  if (status === "error") return "error"
  const p = parts.at(-1)
  if (!p || p.type === "reasoning") return "thinking"
  if (p.type.startsWith("tool-") || p.type === "dynamic-tool") return p.state?.startsWith("output") ? "thinking" : "working"
  return "speaking"
}

/** A complete conversation with one agent or several. Give it the output of useChat(). */
export function AgentChat({ agent, agents = [agent], messages, status, onSend, onStop, onRetry, onApproval, tools, suggestions, greeting, error, composer, className, children, ...props }: AgentChatProps) {
  const [feedback, setFeedback] = React.useState<Record<string, "good" | "bad" | null>>({})
  const lastRole = messages.at(-1)?.role
  const pending = messages.some((m) => stateOfTurn(m.parts, "ready", false) === "waiting")

  return (
    <div data-slot="agent-chat" className={cn("flex min-h-0 flex-1 flex-col", className)} {...props}>
      {messages.length === 0 ? (
        <div className="grid min-h-0 flex-1 place-items-center overflow-y-auto">
          <EmptyState picture={<AgentAvatar agent={agent} size={112} decorative />} title={greeting ?? `What should ${agent.name} do?`} actions={suggestions && <Suggestions items={suggestions} onSelect={(text) => onSend({ text, files: [] })} className="max-w-xl justify-center" />}>
            {agent.role && <p>{agent.role}</p>}
          </EmptyState>
        </div>
      ) : (
        <Conversation status={status} agentName={agent.name} label={`Conversation with ${agent.name}`}>
          {messages.map((m, i) => {
            if (m.role === "system") return null
            const text = m.parts.filter((p) => p.type === "text").map((p) => p.text).join("\n\n")
            if (m.role === "user") return <UserMessage key={m.id}>{text}</UserMessage>
            const speaker = agents.find((a) => a.id === m.agentId) ?? agent
            const last = i === messages.length - 1
            const state = stateOfTurn(m.parts, status, last)
            return (
              <AgentMessage key={m.id} agent={speaker} state={state}>
                <MessageParts parts={m.parts} streaming={last && status === "streaming"} tools={tools} onApproval={onApproval} />
                {state === "idle" && text && <MessageActions text={text} onRetry={last ? onRetry : undefined} feedback={feedback[m.id]} onFeedback={(v) => setFeedback({ ...feedback, [m.id]: v })} />}
              </AgentMessage>
            )
          })}
          {status === "submitted" && lastRole === "user" && <AgentMessage agent={agent} state="thinking" />}
          {status === "error" && (
            <Notice kind="error" title={`${agent.name} could not reply`} actions={onRetry && <Button size="sm" variant="outline" onClick={onRetry}>Try again</Button>}>
              {error ?? "The connection dropped. Your message is safe."}
            </Notice>
          )}
          {children}
        </Conversation>
      )}
      <div className="mx-auto w-full max-w-3xl px-4 pt-1 pb-4">
        <Composer onSubmit={onSend} status={status} onStop={onStop} agentName={agent.name} placeholder={pending ? `${agent.name} is waiting for your decision` : undefined} {...composer} />
      </div>
    </div>
  )
}
