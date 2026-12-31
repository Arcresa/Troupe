"use client"

import * as React from "react"
import { TOOL_STATE_TO_AGENT, type ToolPartState } from "@/lib/troupe/agent"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { StateMark } from "@/components/troupe/state-mark"

/** A run of calls folded into one line, so ten searches do not bury the answer. */
export function ToolCallGroup({ title, state, children, defaultOpen, className }: { title: string; state: ToolPartState; children: React.ReactNode; defaultOpen?: boolean; className?: string }) {
  return (
    <Disclosure empty={React.Children.toArray(children).length === 0} defaultOpen={defaultOpen} className={className} data-slot="tool-call-group">
      <DisclosureTrigger className="py-1 text-quiet enabled:hover:text-foreground">
        <StateMark state={TOOL_STATE_TO_AGENT[state]} />
        <span className="font-medium">{title}</span>
      </DisclosureTrigger>
      <DisclosureContent><div className="grid gap-2 pt-2">{children}</div></DisclosureContent>
    </Disclosure>
  )
}
