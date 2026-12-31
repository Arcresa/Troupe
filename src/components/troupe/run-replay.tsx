"use client"

import * as React from "react"
import { Pause, Play, SkipBack, SkipForward } from "lucide-react"
import type { AgentState } from "@/lib/troupe/agent"
import { IconButton } from "@/components/troupe/icon-button"
import { Segmented } from "@/components/troupe/segmented"
import { Slider } from "@/components/troupe/slider"
import { StateMark } from "@/components/troupe/state-mark"
import { cn } from "@/lib/utils"

export interface ReplayMoment {
  id: string
  /** Seconds from the start. */
  at: number
  /** What the agent did: "Measured stair 2". */
  title: string
  state?: AgentState
  /** What there was to see at that moment. */
  content?: React.ReactNode
}
export interface RunReplayProps extends React.ComponentProps<"section"> {
  /** Names the run. */
  label: string
  /** In the order they happened. */
  moments: ReplayMoment[]
  /** How long the run took, in seconds. */
  length: number
  /** Where to begin, in seconds. */
  start?: number
  /** Runs of an hour are watched faster. Each is a choice. */
  speeds?: number[]
  /** Called with the id of the moment on show. */
  onMomentChange?: (id: string) => void
}
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`

/** Watch again what an agent did. Play it, drag through it, or step from one moment to the next. */
export function RunReplay({ label, moments, length, start = 0, speeds = [1, 8, 30], onMomentChange, className, ...props }: RunReplayProps) {
  const [now, setNow] = React.useState(start)
  const [playing, setPlaying] = React.useState(false)
  const [speed, setSpeed] = React.useState(speeds[Math.min(1, speeds.length - 1)] ?? 1)
  React.useEffect(() => {
    if (!playing) return
    const t = setInterval(() => setNow((n) => Math.min(length, n + speed / 10)), 100)
    return () => clearInterval(t)
  }, [playing, speed, length])
  React.useEffect(() => { if (now >= length) setPlaying(false) }, [now, length])
  const i = Math.max(0, moments.map((m) => m.at <= now).lastIndexOf(true))
  const on = moments[i]
  const tell = React.useRef(onMomentChange)
  tell.current = onMomentChange
  React.useEffect(() => { if (on) tell.current?.(on.id) }, [on?.id])
  if (!on) return null
  const go = (n: number) => (setPlaying(false), setNow(moments[Math.max(0, Math.min(moments.length - 1, n))].at))
  return (
    <section aria-label={label} data-slot="run-replay" className={cn("@container min-w-0 rounded-lg border border-border text-sm", className)} {...props}>
      <div className="grid @2xl:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="grid min-h-56 min-w-0 grid-rows-[minmax(0,1fr)_auto]">
          <div key={on.id} className="tp-turn min-w-0 p-4" data-state="active">{on.content}</div>
          <p aria-live={playing ? "off" : "polite"} className="flex items-center gap-2 border-t border-border px-4 py-2.5"><StateMark state={on.state ?? "working"} className="shrink-0 text-agent-ink" /><span className="font-medium">{on.title}</span></p>
        </div>
        <ol aria-label="Moments" className="grid max-h-72 content-start overflow-y-auto border-border max-@2xl:hidden @2xl:border-s">
          {moments.map((m, n) => <li key={m.id} aria-current={n === i || undefined} className={cn("flex gap-3 border-b border-border px-3 py-2 last:border-0", n === i ? "bg-muted font-medium" : n > i && "text-quiet")}><span className="tabular-nums">{clock(m.at)}</span><span className="min-w-0">{m.title}</span></li>)}
        </ol>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border p-2.5">
        <span className="flex">
          <IconButton label="Moment before" disabled={i === 0 && now <= on.at} onClick={() => go(now - on.at > 2 ? i : i - 1)}><SkipBack aria-hidden /></IconButton>
          <IconButton label={playing ? "Pause" : now >= length ? "Play again" : "Play"} variant="primary" onClick={() => (now >= length && setNow(0), setPlaying(!playing))}>{playing ? <Pause aria-hidden /> : <Play aria-hidden />}</IconButton>
          <IconButton label="Next moment" disabled={i === moments.length - 1} onClick={() => go(i + 1)}><SkipForward aria-hidden /></IconButton>
        </span>
        <div className="relative min-w-40 flex-1" dir="ltr">
          {moments.map((m) => <span key={m.id} aria-hidden className="absolute top-1/2 h-2.5 w-px -translate-y-1/2 bg-foreground" style={{ left: `calc(8px + ${m.at / (length || 1)} * (100% - 16px))` }} />)}
          <Slider label="Where in the run" value={[now]} max={length} step={1} onValueChange={([v]) => setNow(v)} formatValue={(v) => `${clock(v)}, ${moments[Math.max(0, moments.map((m) => m.at <= v).lastIndexOf(true))].title}`} />
        </div>
        <span className="text-quiet tabular-nums">{clock(now)} of {clock(length)}</span>
        {speeds.length > 1 && <Segmented label="Speed" value={String(speed)} onValueChange={(v) => setSpeed(+v)} options={speeds.map((s) => ({ value: String(s), label: `${s}×` }))} />}
      </div>
    </section>
  )
}
