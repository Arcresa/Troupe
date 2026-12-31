"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export type ConfidenceLevel = "sure" | "likely" | "unsure"

const LEVEL: Record<ConfidenceLevel, { filled: number; word: string }> = { sure: { filled: 3, word: "Sure" }, likely: { filled: 2, word: "Likely" }, unsure: { filled: 1, word: "Not sure" } }

export interface ConfidenceProps extends React.ComponentProps<"span"> {
  level: ConfidenceLevel
  /** What would settle it: "Check on site". Worth giving whenever it is not sure. */
  check?: string
}

/** How far to trust one statement. Three plain levels, because a percentage promises more than an agent can know. */
export function Confidence({ level, check, className, ...props }: ConfidenceProps) {
  const { filled, word } = LEVEL[level]
  return (
    <span data-slot="confidence" className={cn("inline-flex max-w-full items-baseline gap-1.5 text-[13px]", level === "unsure" ? "text-warning" : "text-quiet", className)} {...props}>
      <svg viewBox="0 0 14 10" width="14" height="10" aria-hidden className="shrink-0">{[0, 1, 2].map((i) => <rect key={i} x={i * 5 + 0.5} y={6.5 - i * 3} width="3" height={3 + i * 3} fill={i < filled ? "currentColor" : "none"} stroke="currentColor" />)}</svg>
      <span className="shrink-0 font-medium whitespace-nowrap">{word}</span>{check && <span className="min-w-0 wrap-anywhere">{check}</span>}
    </span>
  )
}
