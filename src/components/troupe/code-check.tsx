"use client"

import * as React from "react"
import { ExternalLink } from "lucide-react"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { StateMark } from "@/components/troupe/state-mark"
import { Button } from "@/components/troupe/button"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { cn } from "@/lib/utils"

export type CheckOutcome = "fails" | "unclear" | "meets"
export interface RuleCheck {
  id: string
  /** The rule's own number: "Section 4.2". */
  section: string
  title: string
  outcome: CheckOutcome
  /** What the drawing or model has. */
  found?: string
  /** What the rule asks for. */
  asked?: string
  /** Where on the drawings: "A-101, stair 2". */
  where?: string
  /** A short quote from the rule. */
  quote?: string
  url?: string
  /** What would make it pass, or what a person has to look at. */
  advice?: React.ReactNode
  /** Someone has settled it by hand. */
  settled?: { by: string; outcome: "fails" | "meets" }
}
export interface CodeCheckProps extends Omit<React.ComponentProps<"section">, "title"> {
  title: string
  /** The exact rules that were used, with their year: "City building code 2024". */
  basis: string
  checks: RuleCheck[]
  /** Opens the place on the drawing. */
  onShow?: (id: string) => void
  /** Lets a person decide what the agent couldn't. */
  onSettle?: (id: string, outcome: "fails" | "meets") => void
}
const GROUPS: { outcome: CheckOutcome; title: string; state: "error" | "waiting" | "done" }[] = [
  { outcome: "fails", title: "Does not meet the rule", state: "error" },
  { outcome: "unclear", title: "A person has to look", state: "waiting" },
  { outcome: "meets", title: "Meets the rule", state: "done" },
]
/** A design held against its rules, one by one. Each result names its rule and its place, and what is unclear says so. */
export function CodeCheck({ title, basis, checks, onShow, onSettle, className, ...props }: CodeCheckProps) {
  useAnnounce()
  const id = React.useId()
  const heads = React.useRef(new Map<string, HTMLElement>())
  const outcome = (c: RuleCheck) => c.settled?.outcome ?? c.outcome
  const count = (o: CheckOutcome) => checks.filter((c) => outcome(c) === o).length
  const settle = (c: RuleCheck, o: "fails" | "meets") => {
    onSettle!(c.id, o)
    announce(`${c.title}: ${o === "meets" ? "meets the rule" : "does not meet the rule"}`)
    heads.current.get("unclear")?.focus()
  }
  return (
    <section aria-labelledby={id} data-slot="code-check" className={cn("wrap-anywhere grid min-w-0 gap-5 text-sm", className)} {...props}>
      <header className="grid min-w-0 gap-1 wrap-anywhere">
        <h3 id={id} className="font-heading text-lg font-semibold">{title}</h3>
        <p className="text-quiet">{checks.length} rules from {basis}: {count("fails")} not met, {count("unclear")} for a person, {count("meets")} met.</p>
      </header>
      {GROUPS.map((g) => {
        const items = checks.filter((c) => outcome(c) === g.outcome)
        if (!items.length && g.outcome !== "unclear") return null
        const rows = (
          <ul role="list" className="grid border-t border-border">
            {items.map((c) => (
              <li key={c.id} className="border-b border-border">
                <Disclosure defaultOpen={g.outcome === "fails" && items.indexOf(c) === 0}>
                  <DisclosureTrigger className="min-h-11 py-2"><span className="grid min-w-0 gap-x-3 @md:grid-cols-[7rem_minmax(0,1fr)]"><span className="text-quiet">{c.section}</span><span className="font-medium wrap-anywhere">{c.title}</span></span></DisclosureTrigger>
                  <DisclosureContent>
                    <div className="grid gap-3 pb-4 @md:ps-31">
                      {(c.found || c.asked || c.where) && <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1">{([["Found", c.found], ["Asked for", c.asked], ["Where", c.where]] as const).map(([k, v]) => v && <React.Fragment key={k}><dt className="text-quiet">{k}</dt><dd className={cn("wrap-anywhere", k === "Found" && g.outcome === "fails" && "font-medium text-alarm")}>{v}</dd></React.Fragment>)}</dl>}
                      {c.advice && <div className="wrap-anywhere">{c.advice}</div>}
                      {c.quote && <blockquote className="border-s-2 border-border ps-3 wrap-anywhere text-quiet">“{c.quote}”</blockquote>}
                      {c.settled && <p className="text-quiet">Decided by {c.settled.by}.</p>}
                      <div className="flex flex-wrap items-center gap-2 empty:hidden">
                        {onShow && c.where && <Button size="sm" variant="outline" onClick={() => onShow(c.id)}>Show on the drawing<span className="sr-only">: {c.title}</span></Button>}
                        {onSettle && g.outcome === "unclear" && <><Button size="sm" variant="outline" onClick={() => settle(c, "meets")}>It meets the rule<span className="sr-only">: {c.title}</span></Button><Button size="sm" variant="outline" onClick={() => settle(c, "fails")}>It does not<span className="sr-only">: {c.title}</span></Button></>}
                        {c.url && <a href={c.url} target="_blank" rel="noreferrer" className="inline-flex min-h-8 items-center gap-1.5 underline underline-offset-3">Read {c.section}<ExternalLink aria-hidden className="size-3.5" /><span className="sr-only"> (opens a new tab)</span></a>}
                      </div>
                    </div>
                  </DisclosureContent>
                </Disclosure>
              </li>
            ))}
          </ul>
        )
        const head = <h4 ref={(el) => void (el ? heads.current.set(g.outcome, el) : heads.current.delete(g.outcome))} tabIndex={-1} className="flex items-center gap-2 font-semibold outline-none"><StateMark state={g.state} />{g.title} <span className="font-normal text-quiet tabular-nums">{items.length}</span></h4>
        if (g.outcome === "meets") return <Disclosure key={g.outcome} className="@container"><DisclosureTrigger className="min-h-10">{head}</DisclosureTrigger><DisclosureContent className="pt-2">{rows}</DisclosureContent></Disclosure>
        return <div key={g.outcome} className="@container grid gap-2">{head}{items.length ? rows : <p className="text-quiet">Nothing left to look at.</p>}</div>
      })}
      <p className="text-quiet">A first check by an agent. It does not replace the review of a licensed professional or the authority's decision.</p>
    </section>
  )
}
