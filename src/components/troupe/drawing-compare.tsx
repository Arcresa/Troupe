"use client"

import * as React from "react"
import { Segmented } from "@/components/troupe/segmented"
import { Slider } from "@/components/troupe/slider"
import { cn } from "@/lib/utils"

export interface DrawingCompareProps extends React.ComponentProps<"section"> {
  /** The sheet's name. */
  sheet: string
  before: { label: string; drawing: React.ReactNode }
  after: { label: string; drawing: React.ReactNode }
  /** What changed, in words. The drawing alone would leave out people who can't see it. */
  changes: { id: string; title: string; at?: [x: number, y: number, width: number, height: number] }[]
  defaultMode?: "overlay" | "swipe" | "side"
}
/** Black lines take the colour, white paper stays white. Where both drawings have a line, the two colours make a dark one. */
function Ink({ colour, children }: { colour: string; children: React.ReactNode }) {
  return <div className="relative isolate bg-white">{children}<span aria-hidden className="absolute inset-0 mix-blend-screen" style={{ background: colour }} /></div>
}
/** Two versions of one sheet: on top of each other, wiped across, or side by side. */
export function DrawingCompare({ sheet, before, after, changes, defaultMode = "overlay", className, ...props }: DrawingCompareProps) {
  const id = React.useId()
  const [mode, setMode] = React.useState<string>(defaultMode)
  const [at, setAt] = React.useState(50)
  const [open, setOpen] = React.useState<string | null>(null)
  const frames = changes.map((c, i) => c.at && <span key={c.id} aria-hidden className={cn("absolute border border-dashed border-[#0e0e0d]", open === c.id && "border-2 border-solid")} style={{ left: `${c.at[0]}%`, top: `${c.at[1]}%`, width: `${c.at[2]}%`, height: `${c.at[3]}%` }}><span className="absolute -top-px -left-px grid h-5 min-w-5 place-items-center bg-[#0e0e0d] px-1 text-xs font-semibold text-white">{i + 1}</span></span>)
  return (
    <section aria-labelledby={id} data-slot="drawing-compare" className={cn("wrap-anywhere @container grid min-w-0 gap-4", className)} {...props}>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h3 id={id} className="text-base font-semibold">{sheet}</h3>
        <Segmented label="How to compare" value={mode} onValueChange={setMode} options={[{ value: "overlay", label: "Overlay" }, { value: "swipe", label: "Swipe" }, { value: "side", label: "Side by side" }]} />
      </header>
      {mode === "side" ? (
        <div className="grid gap-4 @2xl:grid-cols-2">{[before, after].map((v, i) => <figure key={i} className="min-w-0"><div className="relative border border-border bg-white text-[#0e0e0d]">{v.drawing}{i === 1 && frames}</div><figcaption className="pt-2 text-sm text-quiet">{v.label}</figcaption></figure>)}</div>
      ) : mode === "swipe" ? (
        <div className="grid gap-3">
          <div dir="ltr" className="relative overflow-hidden border border-border bg-white text-[#0e0e0d]">
            {before.drawing}
            <div aria-hidden className="absolute inset-0 bg-white" style={{ clipPath: `inset(0 0 0 ${at}%)` }}>{after.drawing}</div>
            {frames}
            <span aria-hidden className="absolute inset-y-0 w-0.5 bg-[#c8391a]" style={{ left: `calc(${at}% - 1px)` }} />
          </div>
          <div dir="ltr" className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 text-sm"><span className="text-quiet">{before.label}</span><Slider dir="ltr" label={`How much of ${before.label} to show`} value={[at]} min={0} max={100} step={5} onValueChange={([v]) => setAt(v)} formatValue={(v) => `${v}% ${before.label}, ${100 - v}% ${after.label}`} /><span className="text-quiet">{after.label}</span></div>
        </div>
      ) : (
        <div className="grid gap-3">
          <div className="relative isolate border border-border bg-white text-[#0e0e0d]"><Ink colour="#e0431f">{before.drawing}</Ink><div aria-hidden className="absolute inset-0 mix-blend-multiply"><Ink colour="#1f6fd0">{after.drawing}</Ink></div>{frames}</div>
          <ul role="list" className="flex flex-wrap gap-x-5 gap-y-1 text-sm">{[["#e0431f", `Only in ${before.label}`], ["#1f6fd0", `Only in ${after.label}`], ["#1b2f2a", "In both"]].map(([c, t]) => <li key={t} className="flex items-center gap-2"><span aria-hidden className="h-0.5 w-5 forced-color-adjust-none outline outline-border dark:bg-white" style={{ background: c }} />{t}</li>)}</ul>
        </div>
      )}
      <div className="grid gap-2 text-sm">
        <p className="font-medium">{changes.length ? `${changes.length} ${changes.length === 1 ? "change" : "changes"}` : "Nothing changed on this sheet"}</p>
        <ol role="list" className="grid gap-1">{changes.map((c, i) => <li key={c.id} onPointerEnter={() => setOpen(c.id)} onPointerLeave={() => setOpen(null)} className="flex gap-2.5 rounded-md py-1"><span aria-hidden className="grid h-5 min-w-5 place-items-center bg-foreground text-xs font-semibold text-background">{i + 1}</span><span className="min-w-0 wrap-anywhere">{c.title}</span></li>)}</ol>
      </div>
    </section>
  )
}
