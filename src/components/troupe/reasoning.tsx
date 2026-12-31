"use client"

import * as React from "react"
import { StateMark } from "@/components/troupe/state-mark"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { cn } from "@/lib/utils"

export interface ReasoningProps extends Omit<React.ComponentProps<typeof Disclosure>, "children"> {
  children: string
  streaming?: boolean
  /** Seconds spent, once finished. */
  seconds?: number
}

/** Thinking stays folded. While it streams, the newest line shows so the wait has a shape. */
export function Reasoning({ children, streaming, seconds, className, ...props }: ReasoningProps) {
  const lines = children.trim().split("\n").filter(Boolean)
  return (
    <Disclosure empty={lines.length === 0} data-slot="reasoning" className={cn("min-w-0", className)} {...props}>
      <DisclosureTrigger className="py-1 text-quiet enabled:hover:text-foreground">
        {streaming && <StateMark state="thinking" />}
        <span className={cn("shrink-0 font-medium", streaming && "tp-shimmer")}>{streaming ? "Thinking" : seconds ? `Thought for ${seconds} ${seconds === 1 ? "second" : "seconds"}` : "Thought it through"}</span>
        {streaming && <span aria-hidden key={lines.length} className="tp-roll min-w-0 truncate">{lines.at(-1)}</span>}
      </DisclosureTrigger>
      <DisclosureContent>
        <div className="mt-1 grid gap-2 rounded-xl bg-muted px-4 py-3 text-sm leading-relaxed text-quiet">
          {lines.map((l, i) => <p key={i}>{l}</p>)}
        </div>
      </DisclosureContent>
    </Disclosure>
  )
}
