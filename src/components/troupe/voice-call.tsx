"use client"

import * as React from "react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { VoiceBar, type VoiceBarProps } from "@/components/troupe/voice-bar"
import { VoiceLevels } from "@/components/troupe/voice-levels"
import { TideField } from "@/components/troupe/tide-field"
import { cn } from "@/lib/utils"

export interface VoiceCallProps extends React.ComponentProps<"section"> {
  agent: Agent
  state: AgentState
  /** Loudness samples from 0 to 1, newest last. The mouth follows the last one while speaking. */
  levels: number[]
  /** What is being said, so the call works without sound. */
  caption?: { who: string; text: string }
  elapsed?: string
  controls: Pick<VoiceBarProps, "muted" | "onMutedChange" | "captions" | "onCaptionsChange" | "onEnd">
}

/** Talking with an agent, by voice. */
export function VoiceCall({ agent, state, levels, caption, elapsed, controls, className, children, ...props }: VoiceCallProps) {
  return (
    <AgentScope agent={agent} state={state} asChild>
      <section aria-label={`Call with ${agent.name}`} data-slot="voice-call" className={cn("relative isolate flex min-h-0 flex-1 flex-col items-center justify-between gap-6 bg-agent-soft px-4 py-8 text-center", className)} {...props}>
        <TideField shape="bottom" speed={state === "speaking" ? 1.6 : 0.8} level={state === "speaking" ? 0.35 + (levels.at(-1) ?? 0) * 0.65 : state === "thinking" || state === "working" ? 0.45 : state === "listening" ? 0.25 : 0.12} className="-z-10" />
        <header className="grid justify-items-center gap-1">
          <h2 className="font-heading text-2xl font-semibold">{agent.name}</h2>
          <AgentStateLabel state={controls.muted && state === "listening" ? "offline" : state}>{controls.muted && state === "listening" ? "Can't hear you, microphone off" : undefined}</AgentStateLabel>
          {elapsed && <span className="text-[13px] text-quiet tabular-nums">{elapsed}</span>}
        </header>
        <AgentAvatar agent={agent} state={state} level={state === "speaking" ? (levels.at(-1) ?? 0) : undefined} size={320} decorative className="h-auto! w-[min(20rem,70%)]!" />
        <VoiceLevels levels={levels} bars={32} />
        {controls.captions && caption && <p className="min-h-14 max-w-lg rounded-md bg-agent-soft px-3 py-1 text-lg text-balance"><span className="font-semibold">{caption.who}: </span>{caption.text}</p>}
        {children}
        <VoiceBar {...controls} />
      </section>
    </AgentScope>
  )
}
