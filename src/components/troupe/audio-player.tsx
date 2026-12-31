"use client"

import * as React from "react"
import { Pause, Play, RotateCcw, RotateCw } from "lucide-react"
import { focusRing } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/troupe/select"
import { Swap } from "@/components/troupe/swap"
import { cn } from "@/lib/utils"

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`
export interface AudioPlayerProps extends Omit<React.ComponentProps<"div">, "title" | "onTimeUpdate"> {
  src: string
  /** Names the recording. */
  title: string
  /** Loudness along the way, from 0 to 1. Without it, a plain line is drawn. */
  peaks?: number[]
  /** Called while it plays, for a transcript that follows. */
  onTimeChange?: (seconds: number) => void
  /** The element itself, to move to a time from outside. */
  audioRef?: React.Ref<HTMLAudioElement>
  /** Known before the file has loaded, in seconds. */
  duration?: number
}
/** A recording, or a reply read aloud. Its sound is drawn in columns of dots, which fill as it plays. Never starts by itself. */
export function AudioPlayer({ src, title, peaks, onTimeChange, audioRef, duration, className, ...props }: AudioPlayerProps) {
  const audio = React.useRef<HTMLAudioElement>(null)
  React.useImperativeHandle(audioRef, () => audio.current!)
  const [on, setOn] = React.useState(false)
  const [at, setAt] = React.useState(0)
  const [length, setLength] = React.useState(duration ?? 0)
  const [rate, setRate] = React.useState("1")
  const [bad, setBad] = React.useState(false)
  const seek = (s: number) => {
    const to = Math.max(0, Math.min(length, s))
    if (audio.current) audio.current.currentTime = to
    setAt(to)
    onTimeChange?.(to)
  }
  const bars = peaks?.length ? Array.from({ length: 56 }, (_, i) => Math.max(...peaks.slice(Math.floor((i / 56) * peaks.length), Math.max(Math.floor((i / 56) * peaks.length) + 1, Math.floor(((i + 1) / 56) * peaks.length))))) : null
  const share = length ? at / length : 0
  return (
    <div role="group" aria-label={title} data-slot="audio-player" className={cn("grid min-w-0 gap-2 rounded-lg border border-border bg-card p-3 text-card-foreground", className)} {...props}>
      <audio ref={audio} src={src} preload="metadata" onPlay={() => setOn(true)} onPause={() => setOn(false)} onEnded={() => setOn(false)} onError={() => setBad(true)} onLoadedMetadata={(e) => Number.isFinite(e.currentTarget.duration) && setLength(e.currentTarget.duration)} onTimeUpdate={(e) => (setAt(e.currentTarget.currentTime), onTimeChange?.(e.currentTarget.currentTime))} />
      <div className="flex min-w-0 items-center gap-3">
        <IconButton label={on ? `Pause ${title}` : `Play ${title}`} variant="primary" size="icon" disabled={bad} onClick={() => (on ? audio.current?.pause() : void audio.current?.play().catch(() => setBad(true)))}><Swap on={on}>{[<Play key="a" className="fill-current" />, <Pause key="b" className="fill-current" />]}</Swap></IconButton>
        <div
          dir="ltr" role="slider" tabIndex={0} aria-label={`Place in ${title}`} aria-valuemin={0} aria-valuemax={Math.round(length)} aria-valuenow={Math.round(at)} aria-valuetext={`${clock(at)} of ${clock(length)}`}
          onPointerDown={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.setPointerCapture(e.pointerId); seek(((e.clientX - r.left) / r.width) * length) }}
          onPointerMove={(e) => { if (!e.buttons) return; const r = e.currentTarget.getBoundingClientRect(); seek(((e.clientX - r.left) / r.width) * length) }}
          onKeyDown={(e) => { const to = { ArrowLeft: at - 5, ArrowDown: at - 5, ArrowRight: at + 5, ArrowUp: at + 5, PageDown: at - 30, PageUp: at + 30, Home: 0, End: length }[e.key]; if (to !== undefined) (e.preventDefault(), seek(to)) }}
          className={cn("relative flex h-10 min-w-0 flex-1 cursor-pointer touch-none items-center gap-[2px] rounded-sm", focusRing)}
        >
          {bars ? bars.map((b, i) => <span key={i} className={cn("min-w-0 flex-1 [mask:linear-gradient(#000_3px,#0000_0)_0_0/100%_4px]", (i + 0.5) / 56 <= share ? "bg-agent-ink forced-colors:bg-[Highlight]" : "bg-input/70")} style={{ height: `${Math.max(4, Math.round((b * 40) / 4) * 4)}px` }} />)
            : <><span className="h-px w-full bg-input" /><span className="absolute inset-y-0 left-0 my-auto h-[3px] bg-agent-ink" style={{ width: `${share * 100}%` }} /></>}
          <span aria-hidden className="absolute inset-y-0 w-px bg-foreground" style={{ left: `${share * 100}%` }} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1 text-[13px]">
        <span className="min-w-0 flex-1 truncate"><span className="font-medium">{title}</span></span>
        {bad ? <span className="text-alarm">This recording can't be played</span> : <span className="px-1 text-quiet tabular-nums">{clock(at)} of {clock(length)}</span>}
        <IconButton label="Back 10 seconds" onClick={() => seek(at - 10)}><RotateCcw /></IconButton>
        <IconButton label="On 10 seconds" onClick={() => seek(at + 10)}><RotateCw /></IconButton>
        <Select value={rate} onValueChange={(v) => (setRate(v), audio.current && (audio.current.playbackRate = Number(v)))}><SelectTrigger variant="ghost" aria-label="Speed"><span className="tabular-nums">{rate}×</span></SelectTrigger><SelectContent>{["0.75", "1", "1.25", "1.5", "2"].map((r) => <SelectItem key={r} value={r}>{r}×</SelectItem>)}</SelectContent></Select>
      </div>
    </div>
  )
}
