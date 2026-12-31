"use client"

import * as React from "react"
import { clock } from "@/components/troupe/audio-player"
import { Button, focusRing } from "@/components/troupe/button"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { cn } from "@/lib/utils"

export interface TranscriptLine {
  /** Seconds from the start. */
  at: number
  who?: string
  text: string
}
export interface TranscriptionProps extends Omit<React.ComponentProps<typeof ScrollArea>, "label" | "children" | "onSelect"> {
  lines: TranscriptLine[]
  /** Where the recording is now, in seconds. */
  time?: number
  /** Makes every line a button that goes there. */
  onSeek?: (seconds: number) => void
  label?: string
}
/** What was said and when. The line being spoken is marked and stays in view, unless someone is reading elsewhere. */
export function Transcription({ lines, time, onSeek, label = "What was said", className, ...props }: TranscriptionProps) {
  const now = time === undefined ? -1 : lines.reduce((n, l, i) => (l.at <= time ? i : n), -1)
  const box = React.useRef<HTMLDivElement>(null)
  const reading = React.useRef(0)
  React.useEffect(() => {
    const [el, line] = [box.current, box.current?.querySelector<HTMLElement>("[data-now]")]
    if (!el || !line || Date.now() - reading.current < 4000) return
    // Moves the list only, never the page.
    el.scrollTo({ top: line.offsetTop - el.clientHeight / 3, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })
  }, [now])
  return (
    <ScrollArea label={label} viewportRef={box} onWheel={() => void (reading.current = Date.now())} onTouchMove={() => void (reading.current = Date.now())} data-slot="transcription" className={cn("max-h-72", className)} {...props}>
      <ol role="list" className="relative grid pe-4 text-sm">
        {lines.map((l, i) => {
          const inside = <><span className="pt-px text-[13px] text-quiet tabular-nums">{clock(l.at)}</span><span className="min-w-0 wrap-anywhere">{l.who && l.who !== lines[i - 1]?.who && <span className="block font-medium">{l.who}</span>}{l.text}</span></>
          const look = cn("grid w-full grid-cols-[3rem_minmax(0,1fr)] gap-2 border-s-2 border-transparent py-1.5 ps-3 text-start transition-colors duration-200", now >= 0 && i !== now && "text-quiet", i === now && "border-agent-ink bg-agent-soft")
          return <li key={i} data-now={i === now || undefined} aria-current={i === now || undefined}>{onSeek ? <Button variant="bare" onClick={() => onSeek(l.at)} className={cn(look, "hover:bg-accent", focusRing, "focus-visible:-outline-offset-2")}>{inside}</Button> : <div className={look}>{inside}</div>}</li>
        })}
      </ol>
    </ScrollArea>
  )
}
