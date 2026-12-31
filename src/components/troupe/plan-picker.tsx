"use client"

import * as React from "react"
import { Check, Minus } from "lucide-react"
import { Badge } from "@/components/troupe/badge"
import { Button } from "@/components/troupe/button"
import { Segmented } from "@/components/troupe/segmented"
import { Ticker } from "@/components/troupe/ticker"
import { cn } from "@/lib/utils"

export interface PricePlan {
  id: string
  name: string
  about: string
  /** Per month, paid by the month and paid by the year. Leave both out for "Ask us". */
  price?: [monthly: number, yearly: number]
  per?: string
  features: { text: string; included?: boolean }[]
  /** The one most people should take. */
  suggested?: boolean
}
export interface PlanPickerProps extends Omit<React.ComponentProps<"section">, "onSelect"> {
  label: string
  plans: PricePlan[]
  /** The plan in use. */
  current?: string
  onChoose: (id: string, paid: "monthly" | "yearly") => void
  currency?: string
}
/** What each plan costs and holds, side by side. Prices turn over when people switch between month and year. */
export function PlanPicker({ label, plans, current, onChoose, currency = "USD", className, ...props }: PlanPickerProps) {
  const id = React.useId()
  const [paid, setPaid] = React.useState<"monthly" | "yearly">("yearly")
  const money = (n: number) => n.toLocaleString("en", { style: "currency", currency, maximumFractionDigits: n % 1 ? 2 : 0 })
  return (
    <section aria-labelledby={id} data-slot="plan-picker" className={cn("wrap-anywhere @container grid min-w-0 gap-6 text-sm", className)} {...props}>
      <header className="flex flex-wrap items-center justify-between gap-4"><h2 id={id} className="font-heading text-2xl font-semibold">{label}</h2><Segmented label="Pay" value={paid} onValueChange={(v) => setPaid(v as typeof paid)} options={[{ value: "monthly", label: "By the month" }, { value: "yearly", label: "By the year" }]} /></header>
      <ul role="list" className="grid gap-px border border-border bg-border @2xl:auto-cols-fr @2xl:grid-flow-col">
        {plans.map((p) => (
          <li key={p.id} className={cn("flex flex-col gap-5 bg-background p-5", p.suggested && "dark text-foreground")}>
            <div className="grid gap-1.5"><h3 className="flex flex-wrap items-center gap-2 font-heading text-lg font-semibold">{p.name}{p.suggested && <Badge>Most studios</Badge>}</h3><p className="text-quiet">{p.about}</p></div>
            <p className="min-h-16">{p.price ? <><span className="font-heading text-4xl font-medium"><Ticker value={p.price[paid === "monthly" ? 0 : 1]} format={money} /></span><span className="mt-1 block text-quiet">{p.per ?? "per person and month"}</span></> : <span className="font-heading text-2xl font-medium">Ask us</span>}</p>
            <Button variant={p.suggested ? "primary" : "outline"} aria-disabled={p.id === current} onClick={() => p.id !== current && onChoose(p.id, paid)}>{p.id === current ? "In use" : `Choose ${p.name}`}</Button>
            <ul role="list" className="grid gap-2 border-t border-border pt-4">{p.features.map((f) => <li key={f.text} className={cn("flex gap-2.5", f.included === false && "text-quiet")}>{f.included === false ? <Minus aria-hidden className="mt-0.5 size-4 shrink-0" /> : <Check aria-hidden className="mt-0.5 size-4 shrink-0" />}<span>{f.included === false && <span className="sr-only">Without </span>}{f.text}</span></li>)}</ul>
          </li>
        ))}
      </ul>
    </section>
  )
}
