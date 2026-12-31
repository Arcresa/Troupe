"use client"

import * as React from "react"
import { focusRing } from "@/components/troupe/button"
import { SourceLink, type Source } from "@/components/troupe/source-link"
import { cn } from "@/lib/utils"

export interface GroundedClaim {
  id: string
  /** One sentence of the answer. */
  text: string
  /** Where it comes from. A sentence without one is marked as the agent's own. */
  from?: { source: Source; /** The words just before. */ before?: string; quote: string; /** The words just after. */ after?: string }
}
export interface GroundedTextProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** Names the answer for screen readers. */
  label: string
  /** The answer, sentence by sentence. */
  claims: GroundedClaim[]
  value?: string | null
  onValueChange?: (id: string) => void
}
/** An answer whose every sentence can be checked. Press one, and the passage it rests on is beside it, with its surroundings. */
export function GroundedText({ label, claims, value, onValueChange, className, ...props }: GroundedTextProps) {
  const [own, setOwn] = React.useState(claims.find((c) => c.from)?.id ?? claims[0]?.id)
  const on = claims.find((c) => c.id === (value ?? own))
  const look = (id: string) => (setOwn(id), onValueChange?.(id))
  const loose = claims.filter((c) => !c.from).length
  return (
    <section aria-label={label} data-slot="grounded-text" className={cn("wrap-anywhere @container min-w-0 text-sm", className)} {...props}>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 @2xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] @2xl:gap-10">
        <div className="grid content-start gap-4">
          <p className="text-lg leading-[1.75]">
            {/* Sentences have to run on like any others, and a button can only be a box. */}
            {claims.map((c) => (
              <React.Fragment key={c.id}>
                <span role="button" tabIndex={0} aria-pressed={c.id === on?.id} onClick={() => look(c.id)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), look(c.id))} className={cn("cursor-pointer rounded-xs [box-decoration-break:clone] px-0.5 transition-colors", c.from ? "underline decoration-agent-line decoration-2 underline-offset-4 hover:bg-agent-soft" : "underline decoration-warning decoration-dotted decoration-2 underline-offset-4 hover:bg-muted", c.id === on?.id && (c.from ? "bg-agent-soft" : "bg-muted"), focusRing)}>{c.text}</span>{" "}
              </React.Fragment>
            ))}
          </p>
          <p className="text-[13px] text-quiet">{claims.length - loose} of {claims.length} sentences rest on a source.{loose > 0 && ` Dotted ones are the agent's own thinking.`}</p>
        </div>
        <aside aria-live="polite" className="grid content-start gap-3 border-s-2 border-agent-line ps-5">
          {on?.from ? <div key={on.id} className="tp-word grid gap-3"><p className="leading-relaxed text-quiet">{on.from.before && <>…{on.from.before} </>}<mark className="bg-agent-soft px-0.5 text-foreground">{on.from.quote}</mark>{on.from.after && <> {on.from.after}…</>}</p><SourceLink source={on.from.source} /></div>
            : <div key={on?.id} className="tp-word grid gap-1.5"><p className="font-medium">No source for this one</p><p className="text-quiet">The agent worked it out from the rest. Check it before you pass it on.</p></div>}
        </aside>
      </div>
    </section>
  )
}
