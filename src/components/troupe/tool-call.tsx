"use client"

import * as React from "react"
import { RotateCcw } from "lucide-react"
import { AGENT_STATE_INFO, TOOL_STATE_TO_AGENT, type ToolPartState } from "@/lib/troupe/agent"
import { AgentCard, AgentPanel } from "@/components/troupe/agent-card"
import { Button } from "@/components/troupe/button"
import { CodeBlock } from "@/components/troupe/code-block"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { Roll } from "@/components/troupe/roll"
import { StateMark } from "@/components/troupe/state-mark"
import { cn } from "@/lib/utils"

const SPOKEN: Record<ToolPartState, string> = {
  "input-streaming": "preparing",
  "input-available": "running",
  "approval-requested": "waiting for you",
  "approval-responded": "running",
  "output-available": "finished",
  "output-denied": "not allowed",
  "output-error": "failed",
}

export interface ToolCallProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** What happened, in words: "Searched 3 supplier catalogues". Not the function name. */
  title: string
  state: ToolPartState
  /** The function name, shown inside for people who want it. */
  tool?: string
  /** One short result or duration at the end of the row: "24 results". */
  detail?: string
  input?: unknown
  /** What came back. An empty list or object says “Nothing was found”. With no input either, the row does not open. */
  output?: unknown
  errorText?: string
  onRetry?: () => void
  defaultOpen?: boolean
}

/** Nothing worth opening for: no value, no text, an empty list, an object without fields. */
const blank = (v: unknown) => v === undefined || v === null || v === "" || (typeof v === "object" && Object.keys(v).length === 0)
const show = (v: unknown) => (typeof v === "string" ? v : JSON.stringify(v, null, 2))

/** One action with a tool. Closed, it is a sentence. Open, it is the evidence. With no evidence, it stays a sentence and does not open. */
export function ToolCall({ title, state, tool, detail, input, output, errorText, onRetry, defaultOpen, className, children, ...props }: ToolCallProps) {
  const busy = AGENT_STATE_INFO[TOOL_STATE_TO_AGENT[state]].busy
  const flat = input && typeof input === "object" && !Array.isArray(input) && Object.values(input).every((v) => typeof v !== "object") ? (input as Record<string, unknown>) : null
  const own = React.Children.toArray(children).length > 0
  const empty = !errorText && !own && blank(input) && blank(output)
  return (
    <AgentCard data-slot="tool-call" data-state={state} className={cn("relative min-w-0", busy && "tp-live", className)} {...props}>
      <Disclosure empty={empty} defaultOpen={defaultOpen ?? state === "output-error"}>
        <DisclosureTrigger className="min-h-11 rounded-xl px-4 py-2 enabled:hover:bg-secondary/60">
          <StateMark state={TOOL_STATE_TO_AGENT[state]} />
          <span className={cn("min-w-0 flex-1 truncate font-medium", busy && "tp-shimmer")}><Roll>{title}</Roll><span className="sr-only">, {SPOKEN[state]}</span></span>
          {detail && <span className="tp-roll shrink-0 text-[13px] text-quiet tabular-nums">{detail}</span>}
        </DisclosureTrigger>
        <DisclosureContent>
          <AgentPanel className="mt-0 grid min-w-0 gap-3 text-sm">
            {errorText && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="min-w-0 flex-1 text-alarm">{errorText}</p>
                {onRetry && <Button size="sm" variant="outline" onClick={onRetry}><RotateCcw /> Try again</Button>}
              </div>
            )}
            {flat && (tool || !blank(flat)) ? (
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1">
                {tool && <><dt className="text-quiet">Tool</dt><dd className="font-mono text-[13px] break-all">{tool}</dd></>}
                {Object.entries(flat).map(([k, v]) => (
                  <React.Fragment key={k}><dt className="text-quiet">{k}</dt><dd className="wrap-anywhere">{String(v)}</dd></React.Fragment>
                ))}
              </dl>
            ) : !blank(input) ? <CodeBlock title={tool ? `${tool} input` : "Input"} code={show(input)} /> : null}
            {own ? children : !blank(output) ? <CodeBlock title="Result" code={show(output)} /> : output != null && !errorText && <p className="text-quiet">Nothing was found.</p>}
          </AgentPanel>
        </DisclosureContent>
      </Disclosure>
    </AgentCard>
  )
}
