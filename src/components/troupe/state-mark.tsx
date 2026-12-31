"use client"

import * as React from "react"
import type { AgentState } from "@/lib/troupe/agent"
import { cn } from "@/lib/utils"

/** The text colour that goes with each state. */
export const STATE_COLOUR: Record<AgentState, string> = {
  idle: "text-quiet",
  listening: "text-agent-ink",
  thinking: "text-agent-ink",
  working: "text-agent-ink",
  speaking: "text-agent-ink",
  waiting: "text-warning",
  done: "text-success",
  error: "text-alarm",
  offline: "text-quiet",
}

/**
 * Nine squares. While an agent is active they play a pattern: [brightness at rest, delay, length].
 * The resting brightness gives each pattern its own silhouette when motion is off.
 */
const AT = [2.6, 8, 13.4]

const RING = [0, 1, 2, 5, 8, 7, 6, 3]

const PATTERN: Partial<Record<AgentState, (i: number) => [rest: number, delay: number, beat: number]>> = {
  // A light runs round the outside.
  thinking: (i) => (i === 4 ? [0.18, 0, 0] : [1 - (RING.indexOf(i) / 8) * 0.82, RING.indexOf(i) / 8, 1.1]),
  // A wave crosses from corner to corner.
  working: (i) => [i % 3 === Math.floor(i / 3) ? 1 : 0.3, ((i % 3) + Math.floor(i / 3)) * 0.13, 0.95],
  // Three columns rise and fall like a voice.
  speaking: (i) => [Math.floor(i / 3) >= [1, 0, 2][i % 3] ? 1 : 0.18, [0.1, 0.42, 0.24][i % 3] - Math.floor(i / 3) * 0.1, 0.72],
  // Ripples arrive at the centre.
  listening: (i) => [i === 4 ? 1 : i % 2 ? 0.75 : 0.2, i === 4 ? 0.5 : i % 2 ? 0.25 : 0, 1.4],
}

const SETTLED: Partial<Record<AgentState, React.ReactNode>> = {
  idle: <rect x="3" y="3" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2" />,
  waiting: (
    <>
      <rect x="2.4" y="2.4" width="11.2" height="11.2" transform="rotate(45 8 8)" fill="currentColor" />
      <path d="M8 4.8v3.8M8 11.1v.1" stroke="var(--state-mark-cut, var(--background))" strokeWidth="2" strokeLinecap="square" />
    </>
  ),
  done: (
    <>
      <rect x="1" y="1" width="14" height="14" fill="currentColor" />
      <path pathLength={1} className="tp-draw" d="m4.8 8.2 2.3 2.3 4.2-4.4" fill="none" stroke="var(--state-mark-cut, var(--background))" strokeWidth="2" strokeLinecap="square" />
    </>
  ),
  error: (
    <>
      <rect x="1" y="1" width="14" height="14" fill="currentColor" />
      <path d="m5.6 5.6 4.8 4.8m0-4.8-4.8 4.8" stroke="var(--state-mark-cut, var(--background))" strokeWidth="2" strokeLinecap="square" />
    </>
  ),
  offline: <path d="M3.5 8h9" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />,
}

/** Active states are made of small squares, settled ones are solid. On a coloured surface, set --state-mark-cut to that colour. */
export function StateMark({ state, size = 16, className, ...props }: { state: AgentState; size?: number } & React.ComponentProps<"svg">) {
  const pattern = PATTERN[state]
  // A mark lands only when it replaces another. On first sight it is simply there.
  const [first] = React.useState(state)
  const [changed, setChanged] = React.useState(false)
  if (!changed && state !== first) setChanged(true)
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden data-slot="state-mark" data-state={state} className={cn("shrink-0", STATE_COLOUR[state], className)} {...props}>
      {pattern
        ? Array.from({ length: 9 }, (_, i) => {
            const [rest, delay, beat] = pattern(i)
            return <rect key={`${state}${i}`} x={AT[i % 3] - 1.7} y={AT[Math.floor(i / 3)] - 1.7} width="3.4" height="3.4" fill="currentColor" fillOpacity={rest} className={beat ? "tp-dot" : undefined} style={beat ? ({ "--tp-beat": `${beat}s`, animationDelay: `${(delay - 1.4) * beat}s` } as React.CSSProperties) : undefined} />
          })
        : <g key={state} className={changed ? "tp-land origin-center" : "[&_.tp-draw]:animate-none [&_.tp-draw]:[stroke-dasharray:none]"}>{SETTLED[state]}</g>}
    </svg>
  )
}
