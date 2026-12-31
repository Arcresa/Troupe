"use client"

import * as React from "react"
import type { ToolPartState } from "@/lib/troupe/agent"
import { Approval } from "@/components/troupe/approval"
import { Boundary } from "@/components/troupe/boundary"
import { Reasoning } from "@/components/troupe/reasoning"
import { Response } from "@/components/troupe/response"
import { Sources } from "@/components/troupe/sources"
import type { Source } from "@/components/troupe/source-link"
import { ToolCall } from "@/components/troupe/tool-call"

/**
 * The parts of a UIMessage from AI SDK 6 or 7, described by shape so nothing has
 * to be installed. A real UIMessage["parts"] array can be passed straight in.
 */
export interface MessagePart {
  type: string
  text?: string
  state?: string
  toolName?: string
  toolCallId?: string
  input?: unknown
  output?: unknown
  errorText?: string
  approval?: { id: string; approved?: boolean; reason?: string; isAutomatic?: boolean }
  url?: string
  title?: string
}

export interface ToolCopy {
  /** The row's sentence for this tool. */
  title: (part: MessagePart) => string
  detail?: (part: MessagePart) => string | undefined
  /** How to ask for permission. Without it, the tool's title and input are used. */
  approval?: (part: MessagePart) => Partial<Omit<React.ComponentProps<typeof Approval>, "onDecide" | "decision">> & { title: string; approveLabel: string }
  /** Replaces the whole card, for tools with their own interface. */
  render?: (part: MessagePart) => React.ReactNode
}

export interface MessagePartsProps {
  parts: readonly MessagePart[]
  streaming?: boolean
  tools?: Record<string, ToolCopy>
  /** Wire to addToolApprovalResponse({ id, approved }). */
  onApproval?: (response: { id: string; approved: boolean; always?: boolean }) => void
}

const readable = (name: string) => name.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[-_]/g, " ").replace(/^./, (c) => c.toUpperCase()).replace(/ [A-Z]/g, (c) => c.toLowerCase())

/** Calls your drawing code inside the boundary, so that data it did not expect breaks this card only. */
function Drawn({ part, draw }: { part: MessagePart; draw: NonNullable<ToolCopy["render"]> }) {
  return draw(part)
}

/** One switch from the wire format to the kit. Unknown parts are skipped, never crash. */
export function MessageParts({ parts, streaming, tools = {}, onApproval }: MessagePartsProps) {
  const sources = parts.filter((p) => p.type === "source-url" && p.url).map((p): Source => ({ title: p.title ?? p.url!, url: p.url! }))
  return (
    <>
      {parts.map((part, i) => {
        const last = i === parts.length - 1
        if (part.type === "text" && part.text) return <Response key={i} streaming={streaming && last}>{part.text}</Response>
        if (part.type === "reasoning" && part.text) return <Reasoning key={i} streaming={part.state === "streaming"}>{part.text}</Reasoning>
        if (part.type === "dynamic-tool" || part.type.startsWith("tool-")) {
          const name = part.type === "dynamic-tool" ? (part.toolName ?? "tool") : part.type.slice(5)
          const copy = tools[name]
          // The ids of calls and the places of the other parts must never meet.
          const key = part.toolCallId ? `call ${part.toolCallId}` : i
          if (copy?.render) return <Boundary key={key} what={`the result of ${readable(name).toLowerCase()}`} resetKeys={[part.output, part.state]}><Drawn part={part} draw={copy.render} /></Boundary>
          const title = copy?.title(part) ?? readable(name)
          const state = (part.state ?? "input-available") as ToolPartState
          if (state === "approval-requested" && part.approval && !part.approval.isAutomatic) {
            const ask = copy?.approval?.(part) ?? {
              title: `${title}?`,
              approveLabel: "Allow",
              facts: Object.entries((part.input as object) ?? {}).map(([label, v]) => ({ label, value: typeof v === "string" ? v : JSON.stringify(v) })),
            }
            const { id } = part.approval
            return <Approval key={key} {...ask} onDecide={(d) => onApproval?.({ id, ...d })} />
          }
          return <ToolCall key={key} title={title} tool={name} state={state} detail={copy?.detail?.(part)} input={part.input} output={part.output} errorText={part.errorText} />
        }
        return null
      })}
      {sources.length > 0 && <Sources sources={sources} />}
    </>
  )
}
