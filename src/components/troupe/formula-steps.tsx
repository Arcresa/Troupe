"use client"

import * as React from "react"
import { Button } from "@/components/troupe/button"
import { Formula } from "@/components/troupe/formula"
import { cn } from "@/lib/utils"

export interface FormulaStepsProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** What is worked out: "Width of stair 2". */
  title: string
  /** Each line as LaTeX, and why it follows from the one before. */
  steps: { tex: string; why: string }[]
  /** Shows them one after the other, at the reader's own pace. */
  oneByOne?: boolean
}

/** A calculation, line by line, with a reason beside every line. The last line is the result. */
export function FormulaSteps({ title, steps, oneByOne, className, ...props }: FormulaStepsProps) {
  const [seen, setSeen] = React.useState(1)
  const shown = oneByOne ? steps.slice(0, seen) : steps
  const all = shown.length === steps.length
  const last = React.useRef<HTMLLIElement>(null)
  return (
    <section aria-label={title} data-slot="formula-steps" className={cn("@container min-w-0 rounded-lg border border-border bg-card text-sm text-card-foreground", className)} {...props}>
      <h4 className="px-4 pt-3 pb-2 font-medium">{title}</h4>
      <ol>
        {shown.map((s, i) => {
          const end = all && i === steps.length - 1
          return (
            <li key={i} ref={i === shown.length - 1 ? last : undefined} tabIndex={-1} className={cn("grid items-center gap-x-6 gap-y-1 border-t border-border px-4 py-3 outline-none @lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]", oneByOne && i > 0 && "tp-arrive", end && "bg-agent-soft")}>
              <Formula display copy={false} className={cn("border-0 bg-transparent p-0 text-start [&_.katex-display]:text-start! [&_.katex-display>.katex]:text-start!", end && "font-semibold")}>{s.tex}</Formula>
              <p className={cn("text-pretty", end ? "font-medium" : "text-muted-foreground")}>{s.why}</p>
            </li>
          )
        })}
      </ol>
      {oneByOne && !all && <div className="border-t border-border p-2.5"><Button size="sm" variant="outline" onClick={() => (setSeen(seen + 1), requestAnimationFrame(() => last.current?.focus()))}>Next line <span className="text-quiet tabular-nums">{seen} of {steps.length}</span></Button></div>}
    </section>
  )
}
