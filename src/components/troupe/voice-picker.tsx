"use client"

import * as React from "react"
import { RadioGroup as R } from "radix-ui"
import { Pause, Play } from "lucide-react"
import { focusRing } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { Swap } from "@/components/troupe/swap"
import { cn } from "@/lib/utils"

export interface VoiceInfo {
  value: string
  name: string
  /** How it sounds: "Calm and low". */
  sound: string
  /** Languages or accent. */
  speaks?: string
  /** A short recording. */
  sample?: string
}
/** How an agent sounds. Every voice can be heard before it is chosen, and only one plays at a time. */
export function VoicePicker({ voices, value, onValueChange, label = "Voice", className }: { voices: VoiceInfo[]; value: string; onValueChange: (value: string) => void; label?: string; className?: string }) {
  const audio = React.useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = React.useState<string | null>(null)
  React.useEffect(() => () => audio.current?.pause(), [])
  const play = (v: VoiceInfo) => {
    audio.current?.pause()
    if (playing === v.value || !v.sample) return setPlaying(null)
    audio.current = new Audio(v.sample)
    audio.current.onended = () => setPlaying(null)
    setPlaying(v.value)
    void audio.current.play().catch(() => setPlaying(null))
  }
  return (
    <R.Root aria-label={label} value={value} onValueChange={onValueChange} data-slot="voice-picker" className={cn("grid min-w-0 divide-y divide-border border-y border-border", className)}>
      {voices.map((v) => (
        <div key={v.value} className="flex min-w-0 items-center gap-2 py-1">
          <R.Item value={v.value} className={cn("group/voice flex min-w-0 flex-1 items-center gap-3 rounded-md px-2 py-2 text-start text-sm hover:bg-accent", focusRing, "focus-visible:-outline-offset-2")}>
            <span aria-hidden className="grid size-4.5 shrink-0 place-items-center rounded-full border border-input group-data-[state=checked]/voice:border-primary"><R.Indicator className="tp-land block size-2.5 rounded-full bg-primary forced-colors:bg-[Highlight]" /></span>
            <span className="grid min-w-0"><span className="font-medium">{v.name}</span><span className="text-[13px] wrap-anywhere text-quiet">{v.sound}{v.speaks && `. ${v.speaks}`}</span></span>
          </R.Item>
          {v.sample && <IconButton label={playing === v.value ? `Stop ${v.name}` : `Hear ${v.name}`} onClick={() => play(v)}><Swap on={playing === v.value}>{[<Play key="a" />, <Pause key="b" />]}</Swap></IconButton>}
        </div>
      ))}
    </R.Root>
  )
}
