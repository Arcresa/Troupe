"use client"

import * as React from "react"
import { Confidence, type ConfidenceProps } from "@/components/troupe/confidence"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { cn } from "@/lib/utils"

export interface RationaleProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** The choice in one line: "I chose the courtyard option". */
  title: string
  /** What it rests on. Say where each reason comes from, so that people can correct it. */
  because: { from: "you" | "rule" | "source" | "guess"; text: React.ReactNode }[]
  /** What was looked at and left out, and why. */
  instead?: { option: string; reason: string }[]
  confidence?: ConfidenceProps
  defaultOpen?: boolean
}

const FROM = { you: "You said", rule: "Rule", source: "Source", guess: "My guess" }

/** Why an agent chose what it chose. Its guesses are marked as guesses. */
export function Rationale({ title, because, instead, confidence, defaultOpen, className, ...props }: RationaleProps) {
  return (
    <div data-slot="rationale" className={cn("wrap-anywhere min-w-0 border-s-2 border-agent-line ps-4 text-sm", className)} {...props}>
      <Disclosure empty={because.length === 0 && !instead?.length} defaultOpen={defaultOpen}>
        <DisclosureTrigger className="min-h-8"><span className="min-w-0 wrap-anywhere"><span className="font-medium">{title}</span></span></DisclosureTrigger>
        {confidence && <Confidence {...confidence} />}
        <DisclosureContent>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 pt-3">
            {because.map((b, i) => <React.Fragment key={i}><dt className={cn("text-quiet", b.from === "guess" && "text-warning")}>{FROM[b.from]}</dt><dd className="wrap-anywhere">{b.text}</dd></React.Fragment>)}
          </dl>
          {instead && instead.length > 0 && <div className="grid gap-1.5 pt-4"><p className="text-quiet">Looked at and left out</p><ul role="list" className="grid gap-1">{instead.map((o) => <li key={o.option} className="wrap-anywhere"><span className="font-medium">{o.option}.</span> {o.reason}</li>)}</ul></div>}
        </DisclosureContent>
      </Disclosure>
    </div>
  )
}
