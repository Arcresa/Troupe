"use client"

import * as React from "react"
import { RadioGroup as R } from "radix-ui"
import { Star } from "lucide-react"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { useAgentScope } from "@/components/troupe/agent-scope"
import { Button, focusRing } from "@/components/troupe/button"
import { Input } from "@/components/troupe/input"
import { cn } from "@/lib/utils"

export interface Variation {
  id: string
  /** What sets it apart: "Timber front, evening". */
  label: string
  /** The picture. Leave it out while it is being made. */
  picture?: React.ReactNode
  /** From 0 to 100 while it is being made. */
  progress?: number
  /** Why there is no picture, and what to do. */
  error?: string
  /** The variation this one was made from. */
  from?: string
  kept?: boolean
}
export interface ImageVariationsProps extends Omit<React.ComponentProps<"section">, "onChange"> {
  label?: string
  items: Variation[]
  value: string | null
  onValueChange: (id: string) => void
  /** Makes more like the chosen one, with an optional wish. */
  onVary?: (id: string, wish: string) => void
  onKeep?: (id: string, kept: boolean) => void
  onRetry?: (id: string) => void
}
/** Pictures an agent made, and where each came from. Choose one, keep it, or ask for more like it. */
export function ImageVariations({ label = "Variations", items, value, onValueChange, onVary, onKeep, onRetry, className, ...props }: ImageVariationsProps) {
  useAnnounce()
  const { agent } = useAgentScope()
  const [wish, setWish] = React.useState("")
  const now = items.find((i) => i.id === value)
  const trail: Variation[] = []
  // Walks back to the first picture. A loop in the data must not become a loop in here.
  for (let v = now; v && !trail.includes(v); v = items.find((i) => i.id === v!.from)) trail.unshift(v)
  return (
    <section aria-label={label} data-slot="image-variations" className={cn("wrap-anywhere @container grid min-w-0 gap-4 text-sm", className)} {...props}>
      <R.Root aria-label={label} value={value ?? ""} onValueChange={onValueChange} className="relative grid grid-cols-[repeat(auto-fill,minmax(min(11rem,45%),1fr))] gap-4 overflow-x-clip p-1">
        {items.map((i) => {
          const making = i.picture === undefined && !i.error
          return (
            <div key={i.id} className="grid min-w-0 content-start gap-1.5">
              <R.Item value={i.id} disabled={making || !!i.error} aria-label={`${i.label}${making ? ", being made" : i.error ? ", failed" : i.kept ? ", kept" : ""}`} className={cn("group relative block aspect-[4/3] w-full tp-frame bg-muted [--tp-frame:transparent] [--tp-handle:transparent] data-[state=checked]:[--tp-frame:var(--agent-ink)] data-[state=checked]:[--tp-handle:var(--background)]", focusRing, "focus-visible:outline-offset-6")}>
                <span aria-hidden className="absolute inset-0 grid overflow-hidden">
                  {i.picture ?? (i.error ? <span className="grid place-items-center p-3 text-center text-alarm">{i.error}</span> : <><span aria-hidden className="tp-dots tp-loading text-input" style={{ clipPath: `inset(${100 - (i.progress ?? 100)}% 0 0 0)` }} /><span aria-hidden className="absolute inset-0 grid place-items-center"><span className="bg-background px-1.5 py-0.5 tabular-nums">{i.progress === undefined ? "Making it" : `${Math.round(i.progress)}%`}</span></span></>)}
                </span>
                {i.kept && <span aria-hidden className="absolute end-1.5 top-1.5 grid size-6 place-items-center bg-background"><Star className="size-3.5 fill-current" /></span>}
              </R.Item>
              <span className="flex items-start justify-between gap-2"><span aria-hidden className="min-w-0 wrap-anywhere">{i.label}</span>{i.error && onRetry && <Button size="sm" variant="outline" onClick={() => onRetry(i.id)}>Try again<span className="sr-only">: {i.label}</span></Button>}</span>
            </div>
          )
        })}
      </R.Root>
      {now && !now.error && (
        <div className="grid gap-3 border-t border-border pt-4">
          {trail.length > 1 && <nav aria-label="Where it came from"><ol role="list" className="flex flex-wrap items-center gap-x-2 gap-y-1">{trail.map((t, i) => <li key={t.id} className="flex items-center gap-2">{i > 0 && <span aria-hidden className="text-quiet">/</span>}{t === now ? <span aria-current="true" className="font-medium">{t.label}</span> : <Button variant="bare" onClick={() => onValueChange(t.id)} className={cn("min-h-6 text-quiet underline underline-offset-3 hover:text-foreground", focusRing)}>{t.label}</Button>}</li>)}</ol></nav>}
          <div className="flex flex-wrap items-center gap-2">
            {onKeep && <Button variant="outline" aria-pressed={!!now.kept} onClick={() => (onKeep(now.id, !now.kept), announce(now.kept ? "No longer kept" : "Kept"))}><Star className={cn(now.kept && "fill-current")} /> {now.kept ? "Kept" : "Keep"}</Button>}
            {onVary && <form className="flex min-w-0 flex-[1_1_18rem] gap-2" onSubmit={(e) => (e.preventDefault(), onVary(now.id, wish.trim()), setWish(""), announce(`${agent?.name ?? "The agent"} is making more`))}><Input aria-label="What should be different" placeholder="What should be different?" value={wish} onChange={(e) => setWish(e.target.value)} /><Button type="submit" variant="agent">More like this</Button></form>}
          </div>
        </div>
      )}
    </section>
  )
}
