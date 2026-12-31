import * as React from "react"
import { cn } from "@/lib/utils"

type Beat = (x: number, y: number) => number | null
/** When each of 25 dots has its turn, from 0 to 1. Null stays quiet. */
const SPIRAL = [0, 1, 2, 3, 4, 15, 16, 17, 18, 5, 14, 23, 24, 19, 6, 13, 22, 21, 20, 7, 12, 11, 10, 9, 8]
const KINDS = {
  spiral: (x, y) => SPIRAL[y * 5 + x] / 25,
  rain: (x, y) => ((y + [0, 3, 1, 4, 2][x]) % 5) / 5,
  ripple: (x, y) => Math.max(Math.abs(x - 2), Math.abs(y - 2)) / 3,
  scan: (_x, y) => (y <= 4 ? y / 5 : 0),
  sweep: (x, y) => (x + y) / 9,
  orbit: (x, y) => { const i = [[1, 0], [2, 0], [3, 0], [4, 1], [4, 2], [4, 3], [3, 4], [2, 4], [1, 4], [0, 3], [0, 2], [0, 1]].findIndex(([a, b]) => a === x && b === y); return i < 0 ? (x === 2 && y === 2 ? 0 : null) : i / 12 },
  build: (x, y) => ((4 - y) * 5 + (y % 2 ? x : 4 - x)) / 25,
  voice: (x, y) => { const reach = [1, 2, 1.4, 2, 1][x]; return Math.abs(y - 2) > reach ? null : (x * 0.17 + Math.abs(y - 2) * 0.16) % 1 },
  cross: (x, y) => (x === y || x + y === 4 ? Math.abs(x - 2) / 3 : null),
  chess: (x, y) => ((x + y) % 2 ? 0 : 0.5),
} satisfies Record<string, Beat>

export interface DotLoaderProps extends Omit<React.ComponentProps<"svg">, "children"> {
  /** How the dots take turns. */
  name?: "spiral" | "rain" | "ripple" | "scan" | "sweep" | "orbit" | "build" | "voice" | "cross" | "chess"
  /** Width and height in pixels. */
  size?: number
  /** What is loading. Pass an empty text when it is written beside it. */
  label?: string
  /** Seconds for one round. */
  seconds?: number
}
/** Twenty-five dots that pass the time in ten different ways. */
export function DotLoader({ name = "spiral", size = 40, label = "Loading", seconds = 1.2, className, ...props }: DotLoaderProps) {
  return (
    <svg viewBox="0 0 29 29" width={size} height={size} role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true} data-slot="dot-loader" className={cn("shrink-0", className)} {...props}>
      {Array.from({ length: 25 }, (_, i) => {
        const [x, y] = [i % 5, Math.floor(i / 5)]
        const at = KINDS[name](x, y)
        // At rest each dot keeps the light of its place in the round, so the loader still has a form without motion.
        return <rect key={`${name}${i}`} x={x * 6} y={y * 6} width="5" height="5" fill="currentColor" fillOpacity={at === null ? 0.12 : 1 - at * 0.8} className={at === null ? undefined : "tp-dot"} style={at === null ? undefined : ({ "--tp-beat": `${seconds}s`, animationDelay: `${(at - 1) * seconds}s` } as React.CSSProperties)} />
      })}
    </svg>
  )
}
