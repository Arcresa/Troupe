"use client"

import * as React from "react"
import { Captions, Mic, MicOff, PhoneOff } from "lucide-react"
import { announce } from "@/hooks/troupe/use-announce"
import { Button } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { Swap } from "@/components/troupe/swap"
import { cn } from "@/lib/utils"

export interface VoiceBarProps extends React.ComponentProps<"div"> {
  muted: boolean
  onMutedChange: (muted: boolean) => void
  captions?: boolean
  onCaptionsChange?: (on: boolean) => void
  onEnd: () => void
}

export function VoiceBar({ muted, onMutedChange, captions, onCaptionsChange, onEnd, className, children, ...props }: VoiceBarProps) {
  return (
    <div role="group" aria-label="Call controls" data-slot="voice-bar" className={cn("flex items-center justify-center gap-2", className)} {...props}>
      <Button variant={muted ? "primary" : "secondary"} size="lg" onClick={() => (onMutedChange(!muted), announce(muted ? "Microphone on" : "Microphone off"))}>
        <Swap on={muted}>{[<Mic key="a" />, <MicOff key="b" />]}</Swap>{muted ? "Unmute" : "Mute"}
      </Button>
      {onCaptionsChange && <IconButton label="Captions" size="icon" variant="secondary" className="size-12 aria-pressed:bg-primary aria-pressed:text-primary-foreground" aria-pressed={captions} onClick={() => onCaptionsChange(!captions)}><Captions /></IconButton>}
      {children}
      <Button variant="destructive" size="lg" onClick={onEnd}><PhoneOff /> End</Button>
    </div>
  )
}
