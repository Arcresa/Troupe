"use client"

import * as React from "react"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { Button } from "@/components/troupe/button"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { cn } from "@/lib/utils"

export interface MaterialChoice {
  id: string
  name: string
  /** Any CSS background, or a picture. */
  swatch: string | React.ReactNode
  /** Kilograms of CO₂ equivalent for each unit, from the maker's declaration. */
  carbon?: number
  /** Price for each unit. */
  cost?: number
  /** Where the numbers come from: "EPD, 2024". A number without a source is a guess. */
  source?: string
}
export interface MaterialLine {
  id: string
  /** Where it is used: "Front, upper floors". */
  use: string
  amount: number
  unit?: string
  chosen: string
  choices: MaterialChoice[]
}
export interface MaterialListProps extends React.ComponentProps<"section"> {
  label?: string
  lines: MaterialLine[]
  onChoose: (line: string, choice: string) => void
  /** Sign before a price. */
  currency?: string
}
const round = (v: number) => Math.round(v).toLocaleString("en")
const tonnes = (kg: number) => (Math.abs(kg) >= 1000 ? `${(kg / 1000).toLocaleString("en", { maximumFractionDigits: 1 })} t` : `${round(kg)} kg`)
const Swatch = ({ of, size = "size-12" }: { of: MaterialChoice["swatch"]; size?: string }) => <span aria-hidden className={cn("relative block shrink-0 overflow-hidden forced-color-adjust-none outline outline-border", size)} style={typeof of === "string" ? { background: of } : undefined}>{typeof of !== "string" && of}</span>
/** What the building is made of, with carbon and price for the amount really used, and what a swap would change. */
export function MaterialList({ label = "Materials", lines, onChoose, currency = "$", className, ...props }: MaterialListProps) {
  useAnnounce()
  const of = (l: MaterialLine) => l.choices.find((c) => c.id === l.chosen) ?? l.choices[0]
  const total = (key: "carbon" | "cost") => lines.reduce((s, l) => s + (of(l)?.[key] ?? 0) * l.amount, 0)
  const unknown = lines.filter((l) => of(l)?.carbon === undefined).length
  const diff = (a: number | undefined, b: number | undefined, amount: number, show: (n: number) => string, noun: string) => {
    if (a === undefined || b === undefined) return `${noun} not known`
    const d = (b - a) * amount
    return Math.abs(d) < 0.5 ? `Same ${noun}` : `${show(Math.abs(d))} ${d < 0 ? "less" : "more"} ${noun}`
  }
  return (
    <section aria-label={label} data-slot="material-list" className={cn("wrap-anywhere grid min-w-0 gap-4 text-sm", className)} {...props}>
      <dl className="flex flex-wrap gap-x-10 gap-y-3">
        <div className="flex flex-col-reverse justify-end"><dt className="text-quiet">Carbon in the materials{unknown > 0 && `, ${unknown} not known`}</dt><dd className="text-2xl font-semibold tracking-tight">{tonnes(total("carbon"))} CO₂e</dd></div>
        <div className="flex flex-col-reverse justify-end"><dt className="text-quiet">Price of the materials</dt><dd className="text-2xl font-semibold tracking-tight">{currency}{round(total("cost"))}</dd></div>
      </dl>
      <ul role="list" className="grid border-t border-border">
        {lines.map((l) => {
          const now = of(l)
          if (!now) return null
          return (
            <li key={l.id} className="border-b border-border py-3">
              <Disclosure>
                <div className="flex items-start gap-3"><Swatch of={now.swatch} />
                  <div className="grid min-w-0 flex-1 gap-0.5"><p className="font-medium wrap-anywhere">{now.name}</p><p className="wrap-anywhere text-quiet">{l.use}, {round(l.amount)} {l.unit ?? "m²"}</p><p className="wrap-anywhere text-quiet">{now.carbon === undefined ? "Carbon not known" : `${tonnes(now.carbon * l.amount)} CO₂e`}{now.cost !== undefined && `, ${currency}${round(now.cost * l.amount)}`}{now.source ? ` (${now.source})` : now.carbon !== undefined ? <span className="text-warning"> (no source)</span> : ""}</p></div>
                </div>
                {l.choices.length > 1 && <DisclosureTrigger className="mt-1 ms-15 min-h-8 w-fit">Compare {l.choices.length - 1} {l.choices.length === 2 ? "other" : "others"}<span className="sr-only"> for {l.use}</span></DisclosureTrigger>}
                <DisclosureContent>
                  <ul role="list" className="ms-15 grid gap-3 pt-2 pb-1">{l.choices.filter((c) => c.id !== now.id).map((c) => <li key={c.id} className="flex flex-wrap items-center gap-3"><Swatch of={c.swatch} size="size-9" /><div className="grid min-w-0 flex-[1_1_12rem]"><span className="font-medium wrap-anywhere">{c.name}</span><span className="wrap-anywhere text-quiet">{diff(now.carbon, c.carbon, l.amount, tonnes, "carbon")}. {diff(now.cost, c.cost, l.amount, (n) => `${currency}${round(n)}`, "money")}.</span></div><Button size="sm" variant="outline" onClick={() => (onChoose(l.id, c.id), announce(`${l.use}: ${c.name}`))}>Use this<span className="sr-only">: {c.name}</span></Button></li>)}</ul>
                </DisclosureContent>
              </Disclosure>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
