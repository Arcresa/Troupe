"use client"

import * as React from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { Button } from "@/components/troupe/button"
import { Notice } from "@/components/troupe/notice"
import { Steps } from "@/components/troupe/steps"
import { cn } from "@/lib/utils"

export interface WizardStep {
  id: string
  title: string
  /** One sentence under the title. */
  about?: string
  content: React.ReactNode
  /** Return a text to say what is missing. Then people stay on this step. */
  check?: () => string | void | Promise<string | void>
}
export interface WizardProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** Names the whole thing: "New project". */
  label: string
  steps: WizardStep[]
  /** Called after the last step. */
  onFinish: () => void
  /** Words on the last button. */
  finish?: string
  /** Shows a way out on the first step. */
  onCancel?: () => void
  /** Called with the id of the step people are on now. */
  onStepChange?: (id: string) => void
}

/** A long form, one question at a time. It says what is missing before it goes on, and keeps what was filled in. */
export function Wizard({ label, steps, onFinish, finish = "Finish", onCancel, onStepChange, className, ...props }: WizardProps) {
  const [i, setI] = React.useState(0)
  const [wrong, setWrong] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const title = React.useRef<HTMLHeadingElement>(null)
  const step = steps[Math.min(i, steps.length - 1)]
  if (!step) return null
  const go = (to: number) => { setI(to); setWrong(""); onStepChange?.(steps[to].id); requestAnimationFrame(() => title.current?.focus()) }
  const next = async () => {
    setBusy(true)
    const missing = await step.check?.()
    setBusy(false)
    if (missing) return setWrong(missing)
    if (i < steps.length - 1) go(i + 1)
    else (setWrong(""), onFinish())
  }
  return (
    <section aria-label={label} data-slot="wizard" className={cn("grid gap-6 rounded-lg border border-border bg-card p-5 text-card-foreground sm:p-6", className)} {...props}>
      <Steps label={label} steps={steps} current={step.id} onSelect={(id) => go(steps.findIndex((s) => s.id === id))} />
      <form className="grid gap-5" onSubmit={(e) => (e.preventDefault(), void next())} noValidate>
        <div><h3 ref={title} tabIndex={-1} className="font-heading text-xl font-semibold outline-none">{step.title}</h3>{step.about && <p className="pt-1 text-sm text-muted-foreground">{step.about}</p>}</div>
        {/* Every step stays in the page, so nothing that was filled in is lost. */}
        {steps.map((s) => <div key={s.id} hidden={s !== step} className="tp-turn min-w-0" data-state={s === step ? "active" : "inactive"}>{s.content}</div>)}
        {wrong && <Notice kind="error" title={wrong} role="alert" />}
        <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
          {i > 0 ? <Button variant="ghost" onClick={() => go(i - 1)}><ArrowLeft aria-hidden className="rtl:rotate-180" /> Back</Button> : onCancel ? <Button variant="ghost" onClick={onCancel}>Cancel</Button> : <span />}
          <Button type="submit" loading={busy}>{i < steps.length - 1 ? <>Next <ArrowRight aria-hidden className="rtl:rotate-180" /></> : finish}</Button>
        </div>
      </form>
    </section>
  )
}
