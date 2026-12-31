"use client"

import * as React from "react"
import { BookOpen, Eye, Lightbulb, Search } from "lucide-react"
import { focusRing } from "@/components/troupe/button"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { StateMark } from "@/components/troupe/state-mark"
import { cn } from "@/lib/utils"

export interface Thought {
  id: string
  title: string
  kind?: "think" | "search" | "read" | "look"
  detail?: string
  /** What was found: links open in a new tab. */
  found?: { label: string; url?: string }[]
  /** Something it looked at. */
  picture?: React.ReactNode
}
export interface ChainOfThoughtProps extends Omit<React.ComponentProps<typeof Disclosure>, "children"> {
  steps: Thought[]
  /** The last step is still going on. */
  streaming?: boolean
  /** What the whole came to: "Read 4 sources in 12 seconds". */
  summary?: string
}
const ICON = { think: Lightbulb, search: Search, read: BookOpen, look: Eye }
const safe = (url?: string) => (url && /^https?:\/\//i.test(url) ? url : undefined)
/** How an agent got to its answer, step by step, with what it searched, read and looked at. For loose thinking, use Reasoning. */
export function ChainOfThought({ steps, streaming, summary, className, defaultOpen = true, ...props }: ChainOfThoughtProps) {
  return (
    <Disclosure empty={steps.length === 0} defaultOpen={defaultOpen} data-slot="chain-of-thought" className={cn("min-w-0", className)} {...props}>
      <DisclosureTrigger className="py-1 text-quiet enabled:hover:text-foreground">
        {streaming && <StateMark state="thinking" />}
        <span className={cn("min-w-0 truncate font-medium", streaming && "tp-shimmer")}>{streaming ? (steps.at(-1)?.title ?? "Thinking") : (summary ?? (steps.length === 0 ? "Thought it through" : `Thought in ${steps.length} ${steps.length === 1 ? "step" : "steps"}`))}</span>
      </DisclosureTrigger>
      <DisclosureContent>
        <ol role="list" className="grid pt-2 text-sm">
          {steps.map((s, i) => {
            const Icon = ICON[s.kind ?? "think"]
            const now = streaming && i === steps.length - 1
            return (
              <li key={s.id} style={{ "--i": i } as React.CSSProperties} className="tp-cascade relative grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3 pb-4 last:pb-0 not-last:before:absolute not-last:before:start-[calc(0.625rem-0.5px)] not-last:before:top-6 not-last:before:bottom-1 not-last:before:w-px not-last:before:bg-border">
                <span className="grid h-5 place-items-center text-quiet">{now ? <StateMark state="thinking" size={14} /> : <Icon aria-hidden className="size-4" />}</span>
                <div className="grid min-w-0 gap-1.5 wrap-anywhere">
                  <p className="font-medium">{s.title}</p>
                  {s.detail && <p className="text-quiet">{s.detail}</p>}
                  {s.found && s.found.length > 0 && <ul role="list" aria-label="Found" className="flex flex-wrap gap-1.5">{s.found.map((f) => <li key={f.label} className="max-w-full">{safe(f.url) ? <a href={safe(f.url)} target="_blank" rel="noreferrer" className={cn("block truncate rounded-md bg-secondary px-2.5 py-0.5 text-[13px] hover:underline", focusRing)}>{f.label}<span className="sr-only"> (opens in a new tab)</span></a> : <span className="block truncate rounded-md bg-secondary px-2.5 py-0.5 text-[13px]">{f.label}</span>}</li>)}</ul>}
                  {s.picture && <div className="mt-1 max-w-56">{s.picture}</div>}
                </div>
              </li>
            )
          })}
        </ol>
      </DisclosureContent>
    </Disclosure>
  )
}
