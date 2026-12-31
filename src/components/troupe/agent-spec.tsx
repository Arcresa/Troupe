"use client"

import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { AgentIdentity } from "@/components/troupe/agent-identity"
import { AgentScope } from "@/components/troupe/agent-scope"
import { CodeBlock } from "@/components/troupe/code-block"
import { Accordion, AccordionItem } from "@/components/troupe/accordion"
import { cn } from "@/lib/utils"

export interface AgentSpecProps extends Omit<React.ComponentProps<"section">, "children"> {
  agent: Agent
  model: string
  /** What it was told, in full. */
  instructions: string
  tools?: { name: string; description: string; /** What it needs to be given, as a JSON schema. */ input?: unknown }[]
  /** The shape of what it returns, as code. */
  output?: string
}
/** How an agent is set up: its model, its orders, its tools. For people who have to trust it, and for those who build it. */
export function AgentSpec({ agent, model, instructions, tools = [], output, className, ...props }: AgentSpecProps) {
  return (
    <AgentScope agent={agent} asChild>
      <section aria-label={`How ${agent.name} is set up`} data-slot="agent-spec" className={cn("grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground", className)} {...props}>
        <div className="flex flex-wrap items-center justify-between gap-3"><AgentIdentity agent={agent} /><code className="rounded-md bg-secondary px-2.5 py-1 font-mono text-[13px] wrap-anywhere">{model}</code></div>
        <Accordion type="multiple" defaultValue={["orders"]}>
          <AccordionItem value="orders" title="What it was told"><p className="whitespace-pre-wrap wrap-anywhere text-foreground">{instructions}</p></AccordionItem>
          {tools.length > 0 && <AccordionItem value="tools" title={`What it can use (${tools.length})`}><ul role="list" className="grid gap-3">{tools.map((t) => <li key={t.name} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1"><span className="font-mono text-[13px] font-medium text-foreground wrap-anywhere">{t.name}</span><span>{t.description}</span>{t.input !== undefined && <CodeBlock title={`Input of ${t.name}`} code={JSON.stringify(t.input, null, 2)} className="mt-1" />}</li>)}</ul></AccordionItem>}
          {output && <AccordionItem value="output" title="What it returns"><CodeBlock title="Output" code={output} /></AccordionItem>}
        </Accordion>
      </section>
    </AgentScope>
  )
}
