"use client"

import * as React from "react"
import { RadioGroup } from "radix-ui"
import { encodeRecipe, recipeFromSeed } from "@/lib/troupe/avatar-engine"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { type Autonomy, AutonomyPicker } from "@/components/troupe/autonomy-picker"
import { Button } from "@/components/troupe/button"
import { DitherField } from "@/components/troupe/dither"
import { Field } from "@/components/troupe/field"
import { Input } from "@/components/troupe/input"
import { MassingModel } from "@/components/troupe/massing-model"
import { RadioCard } from "@/components/troupe/radio-card"
import { Steps } from "@/components/troupe/steps"
import { Textarea } from "@/components/troupe/textarea"
import { cn } from "@/lib/utils"

export interface NewAgent { name: string; avatar: string; job: string; autonomy: Autonomy; task: string }
export interface OnboardingProps extends Omit<React.ComponentProps<"div">, "onSubmit"> {
  /** What a first agent could do. */
  jobs: { value: string; title: string; about: string; /** A first task to start from. */ task: string }[]
  onFinish: (agent: NewAgent) => void
  onSkip?: () => void
}
const STEPS = [{ id: "name", title: "Name" }, { id: "job", title: "Job" }, { id: "limits", title: "Limits" }, { id: "task", title: "First task" }]
const HEAD = { name: "What is its name?", job: "What should it do?", limits: "How far may it go?", task: "Give it something to do" }
/** The first five minutes: people make an agent in four questions, and its building goes up as they answer. */
export function Onboarding({ jobs, onFinish, onSkip, className, ...props }: OnboardingProps) {
  const [at, setAt] = React.useState(0)
  const [a, set] = React.useState<NewAgent>({ name: "", avatar: "", job: "", autonomy: "ask-changes", task: "" })
  const [error, setError] = React.useState<string>()
  const head = React.useRef<HTMLHeadingElement>(null)
  const recipe = recipeFromSeed(a.name.trim().toLowerCase() || "someone new")
  const code = encodeRecipe(recipe)
  const step = STEPS[at].id as keyof typeof HEAD
  const go = (to: number) => (setAt(to), setError(undefined), requestAnimationFrame(() => head.current?.focus()))
  const next = (e: React.FormEvent) => {
    e.preventDefault()
    if (step === "name" && !a.name.trim()) return setError("It needs a name, so that you can call it.")
    if (step === "job" && !a.job) return setError("Choose what it should do. You can change it later.")
    if (step === "task") return onFinish({ ...a, name: a.name.trim(), avatar: code, task: a.task.trim() })
    go(at + 1)
  }
  return (
    <AgentScope tone={recipe.tone} data-slot="onboarding" className={cn("wrap-anywhere @container min-w-0 bg-background text-sm text-foreground", className)} {...props}>
      <div className="grid min-h-[inherit] @3xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <form noValidate onSubmit={next} className="flex flex-col gap-10 p-6 @3xl:p-10">
          <Steps label="Make your first agent" steps={STEPS} current={step} onSelect={(id) => go(STEPS.findIndex((s) => s.id === id))} />
          <div key={step} data-state="active" className="tp-turn my-auto grid w-full max-w-lg gap-6">
            <h1 ref={head} tabIndex={-1} className="font-heading text-[clamp(2.25rem,6cqw,3.75rem)] leading-[0.98] font-medium text-balance outline-none">{HEAD[step]}</h1>
            {step === "name" && <Field label="Name" hint="Its form grows out of the name, and stays with it." error={error}>{(c) => <Input {...c} value={a.name} maxLength={24} autoComplete="off" onChange={(e) => (set({ ...a, name: e.target.value }), setError(undefined))} className="h-14 text-xl sm:text-xl" />}</Field>}
            {step === "job" && <div className="grid gap-3"><RadioGroup.Root aria-label="Job" value={a.job} onValueChange={(job) => (set({ ...a, job, task: jobs.find((j) => j.value === job)?.task ?? "" }), setError(undefined))} className="grid gap-2">{jobs.map((j) => <RadioCard key={j.value} value={j.value} label={j.title} description={j.about} />)}</RadioGroup.Root>{error && <p role="alert" className="text-alarm">{error}</p>}</div>}
            {step === "limits" && <AutonomyPicker value={a.autonomy} onValueChange={(autonomy) => set({ ...a, autonomy })} />}
            {step === "task" && <Field label={`What should ${a.name.trim()} start with?`} hint="Write it the way you would tell a new colleague.">{(c) => <Textarea {...c} rows={4} value={a.task} onChange={(e) => set({ ...a, task: e.target.value })} className="text-base sm:text-base" />}</Field>}
          </div>
          <div className="flex items-center gap-2">{at > 0 && <Button variant="outline" size="lg" onClick={() => go(at - 1)}>Back</Button>}<Button size="lg" type="submit" variant={step === "task" ? "agent" : "primary"}>{step === "task" ? `Start ${a.name.trim()}` : "Go on"}</Button>{onSkip && at === 0 && <Button variant="ghost" size="lg" className="ms-auto text-quiet" onClick={onSkip}>Skip this</Button>}</div>
        </form>
        <div className="dark relative grid place-items-center overflow-hidden bg-background text-foreground @max-3xl:order-first @max-3xl:h-56">
          <DitherField live from="bottom" strength={0.35 + at * 0.13} className="text-agent" />
          <MassingModel massing={code} standing={(at + 1) / 4} label={`${a.name.trim() || "Your agent"}, ${at + 1} of 4 parts built`} site={false} cells={128} className="relative w-full max-w-lg bg-transparent @max-3xl:max-w-64" />
          {a.name.trim() && <p className="absolute start-6 bottom-6 flex items-center gap-3 @max-3xl:hidden"><AgentAvatar recipe={recipe} size={44} decorative /><span className="grid"><span className="font-heading text-lg font-semibold">{a.name.trim()}</span><span className="text-quiet">{jobs.find((j) => j.value === a.job)?.title ?? "New here"}</span></span></p>}
        </div>
      </div>
    </AgentScope>
  )
}
