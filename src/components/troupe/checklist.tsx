"use client"

import * as React from "react"
import { Check } from "lucide-react"
import { useSeen } from "@/hooks/troupe/use-seen"
import { Button } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface ChecklistStep { id: string; title: string; note?: string; done: boolean; /** The words of its button: "Connect the model". */ action?: string }
export interface ChecklistProps extends Omit<React.ComponentProps<"section">, "title"> {
  title: string
  steps: ChecklistStep[]
  onAction: (id: string) => void
}
/** The first steps with something new. The next open one is unfolded, the rest wait in a line each. */
export function Checklist({ title, steps, onAction, className, ...props }: ChecklistProps) {
  const id = React.useId()
  const { ref, seen } = useSeen<HTMLElement>()
  const done = steps.filter((s) => s.done).length
  const next = steps.find((s) => !s.done)
  return (
    <section ref={ref} aria-labelledby={id} data-slot="checklist" className={cn("wrap-anywhere grid min-w-0 gap-4 rounded-xl bg-muted p-4 text-sm", className)} {...props}>
      <header className="grid gap-2.5"><div className="flex items-baseline justify-between gap-3"><h3 id={id} className="font-heading text-lg font-semibold">{title}</h3><span className="shrink-0 text-quiet tabular-nums">{done} of {steps.length}</span></div>
        <div aria-hidden className="flex gap-1">{steps.map((s, i) => <span key={s.id} className="relative h-1.5 flex-1 overflow-hidden"><span className="absolute inset-0 bg-input [mask:var(--tp-dots-1)]" />{s.done && <span className={cn("absolute inset-0 bg-foreground", seen && "tp-grow-x")} style={{ "--i": i } as React.CSSProperties} />}</span>)}</div>
      </header>
      <ol role="list" className="grid overflow-hidden rounded-lg border border-border bg-card">
        {steps.map((s, i) => (
          <li key={s.id} aria-current={s === next ? "step" : undefined} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3 border-border px-3.5 py-3 not-first:border-t">
            <span aria-hidden className={cn("mt-px grid size-5 place-items-center border text-[12px] tabular-nums", s.done ? "border-foreground bg-foreground text-background" : "border-input")}>{s.done ? <Check className="tp-stamp size-3.5" strokeWidth={3} /> : i + 1}</span>
            <div className="grid gap-2"><p className={cn("font-medium", s.done && "text-quiet")}>{s.title}<span className="sr-only">{s.done ? ", done" : ""}</span></p>{s === next && <>{s.note && <p className="text-quiet">{s.note}</p>}{s.action && <Button size="sm" className="mt-1 justify-self-start" onClick={() => onAction(s.id)}>{s.action}</Button>}</>}</div>
          </li>
        ))}
      </ol>
    </section>
  )
}
