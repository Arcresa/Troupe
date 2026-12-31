"use client"

import * as React from "react"
import { Pause, Play } from "lucide-react"
import { IconButton } from "@/components/troupe/icon-button"
import { cn } from "@/lib/utils"

export interface MarqueeProps extends React.ComponentProps<"div"> {
  /** Names what goes by: "Studios that use it". */
  label: string
  /** Pixels a second. */
  speed?: number
  /** Which way it goes. */
  towards?: "start" | "end"
  /** Pixels between two things. */
  gap?: number
}

/** Things that pass by on a band. It waits while someone points at it or tabs into it, and it always has a button to stop it. */
export function Marquee({ label, speed = 40, towards = "start", gap = 32, className, children, ...props }: MarqueeProps) {
  const [paused, setPaused] = React.useState(false)
  const one = React.useRef<HTMLDivElement>(null)
  const [size, setSize] = React.useState({ one: 0, room: 0 })
  React.useEffect(() => {
    const el = one.current!
    const watch = new ResizeObserver(() => setSize({ one: el.offsetWidth, room: el.parentElement!.parentElement!.offsetWidth }))
    watch.observe(el)
    watch.observe(el.parentElement!.parentElement!)
    return () => watch.disconnect()
  }, [])
  // As many copies as it takes to fill the band while the first one is leaving.
  const copies = size.one ? Math.min(12, Math.ceil(size.room / size.one)) : 1
  const row = { gap, paddingInlineEnd: gap }
  return (
    <div role="group" aria-label={label} data-slot="marquee" className={cn("group/marquee flex min-w-0 items-center gap-2", className)} {...props}>
      <div className="min-w-0 flex-1 overflow-hidden">
        <div className={cn("tp-marquee flex w-max motion-reduce:w-auto group-focus-within/marquee:[animation-play-state:paused] group-hover/marquee:[animation-play-state:paused]", paused && "[animation-play-state:paused]!")} style={{ "--tp-far": `${-size.one}px`, animationDuration: `${size.one / Math.max(4, speed)}s`, animationDirection: towards === "end" ? "reverse" : undefined } as React.CSSProperties}>
          <div ref={one} className="flex shrink-0 items-center motion-reduce:shrink motion-reduce:flex-wrap" style={row}>{children}</div>
          {Array.from({ length: copies }, (_, i) => <div key={i} aria-hidden inert className="flex shrink-0 items-center motion-reduce:hidden" style={row}>{children}</div>)}
        </div>
      </div>
      <IconButton label={paused ? `Move ${label}` : `Stop ${label}`} className="motion-reduce:hidden" onClick={() => setPaused(!paused)}>{paused ? <Play aria-hidden /> : <Pause aria-hidden />}</IconButton>
    </div>
  )
}
