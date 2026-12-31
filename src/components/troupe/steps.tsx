import * as React from "react"
import { Check } from "lucide-react"
import { Button, focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface StepsProps extends Omit<React.ComponentProps<"nav">, "onSelect"> {
  /** Names the whole thing: "New project". */
  label: string
  steps: { id: string; title: string }[]
  /** The step people are on. Those before it are done. */
  current: string
  /** Lets people go back to a finished step. */
  onSelect?: (id: string) => void
}
/** Where you are in a form that has several pages. */
export function Steps({ label, steps, current, onSelect, className, ...props }: StepsProps) {
  const at = steps.findIndex((s) => s.id === current)
  return (
    <nav aria-label={label} data-slot="steps" className={cn("@container min-w-0", className)} {...props}>
      <p className="text-sm @lg:hidden"><span className="text-quiet">Step {at + 1} of {steps.length}: </span><span className="font-medium">{steps[at]?.title}</span></p>
      <ol role="list" className="mt-2 grid auto-cols-fr grid-flow-col gap-1.5 @lg:mt-0">
        {steps.map((s, i) => {
          const done = i < at
          const body = <><span aria-hidden className="relative h-1 bg-input/50"><span className={cn("absolute inset-0 origin-left transition-[scale,background-color] duration-300 ease-(--tp-out) rtl:origin-right motion-reduce:transition-none", i > at && "scale-x-0", i === at ? "bg-agent-ink" : "bg-foreground")} /></span><span className="flex items-start gap-1.5 pt-1.5 text-sm @max-lg:sr-only">{done && <Check aria-hidden className="tp-land mt-0.5 size-4 shrink-0 text-success" />}<span className={cn(i === at ? "font-medium" : "text-quiet")}>{s.title}<span className="sr-only">{done ? ", done" : i === at ? "" : ", to do"}</span></span></span></>
          return <li key={s.id} aria-current={i === at ? "step" : undefined} className="min-w-0">{done && onSelect ? <Button variant="bare" onClick={() => onSelect(s.id)} className={cn("grid w-full text-start hover:[&_span]:text-foreground @max-lg:min-h-6", focusRing)}>{body}</Button> : <span className="grid">{body}</span>}</li>
        })}
      </ol>
    </nav>
  )
}
