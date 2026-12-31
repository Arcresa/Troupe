"use client"

import { Button, buttonVariants } from "@/components/troupe/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/troupe/popover"
import { Roll } from "@/components/troupe/roll"
import { cn } from "@/lib/utils"

export interface ContextMeterProps {
  used: number
  limit: number
  parts?: { label: string; tokens: number }[]
  onCompact?: () => void
}

const short = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace(/\.0$/, "")}M` : n >= 1000 ? `${Math.round(n / 1000)}K` : String(n))

/** How full the agent's memory is, and what fills it. */
export function ContextMeter({ used, limit, parts, onCompact }: ContextMeterProps) {
  const pct = Math.min(100, Math.round((used / limit) * 100))
  const tight = pct >= 80
  return (
    <Popover>
      <PopoverTrigger className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "px-2 text-quiet tabular-nums", tight && "text-warning")} aria-label={`Memory ${pct}% full`}>
        <svg viewBox="0 0 20 20" className="size-4.5!" aria-hidden>
          <circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeOpacity=".3" strokeWidth="3" />
          <circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeWidth="3" pathLength="100" strokeDasharray={`${pct} 100`} className="transition-[stroke-dasharray] duration-500 motion-reduce:transition-none" transform="rotate(-90 10 10)" />
        </svg>
        <Roll>{`${pct}%`}</Roll>
      </PopoverTrigger>
      <PopoverContent aria-label="Memory use" className="grid gap-3 text-sm">
        <p><span className="font-semibold">{short(used)} of {short(limit)} tokens used.</span> {tight ? "Older messages will soon be summarised." : "Plenty of room left."}</p>
        {parts && (
          <ul role="list" className="grid gap-2">
            {parts.map((p) => (
              <li key={p.label} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1">
                <span>{p.label}</span><span className="text-quiet tabular-nums">{short(p.tokens)}</span>
                <span aria-hidden className="col-span-2 h-1 rounded-md bg-secondary"><span className="block h-full rounded-md bg-agent-ink" style={{ width: `${(100 * p.tokens) / used}%` }} /></span>
              </li>
            ))}
          </ul>
        )}
        {onCompact && <Button size="sm" variant="outline" onClick={onCompact}>Summarise older messages</Button>}
      </PopoverContent>
    </Popover>
  )
}
