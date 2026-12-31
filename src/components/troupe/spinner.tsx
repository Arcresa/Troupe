import * as React from "react"
import { cn } from "@/lib/utils"

const RING = [0, 1, 2, 5, 8, 7, 6, 3]
/** Something short is happening and nobody knows how long. After a few seconds, say what is going on with an AgentStateLabel or a Progress. */
export function Spinner({ label = "Loading", size = 16, className, ...props }: Omit<React.ComponentProps<"svg">, "children"> & { /** What is loading. Pass an empty text when it is written beside it. */ label?: string; size?: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true} data-slot="spinner" className={cn("shrink-0", className)} {...props}>
      {Array.from({ length: 9 }, (_, i) => i !== 4 && <rect key={i} x={0.9 + (i % 3) * 5.4} y={0.9 + Math.floor(i / 3) * 5.4} width="3.4" height="3.4" fill="currentColor" fillOpacity={1 - (RING.indexOf(i) / 8) * 0.82} className="tp-dot" style={{ "--tp-beat": "0.8s", animationDelay: `${(RING.indexOf(i) / 8 - 1) * 0.8}s` } as React.CSSProperties} />)}
    </svg>
  )
}
