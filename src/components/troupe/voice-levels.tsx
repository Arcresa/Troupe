"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/** Sound as bars. Pass real levels from 0 to 1, newest last; it never makes them up. */
export function VoiceLevels({ levels, bars = 24, className, ...props }: { levels: number[]; bars?: number } & React.ComponentProps<"div">) {
  const shown = [...Array(Math.max(0, bars - levels.length)).fill(0), ...levels.slice(-bars)]
  return (
    <div aria-hidden data-slot="voice-levels" className={cn("flex h-10 items-center justify-center gap-[3px]", className)} {...props}>
      {shown.map((l, i) => <span key={i} className="h-full w-1 rounded-md bg-agent-ink transition-transform duration-100 ease-out motion-reduce:transition-none" style={{ transform: `scaleY(${0.1 + Math.min(1, l) * 0.9})` }} />)}
    </div>
  )
}
