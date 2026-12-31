import * as React from "react"
import { cn } from "@/lib/utils"

export interface DimensionProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** What is measured. The lines stand beside it. */
  children?: React.ReactNode
  /** Its width, written on a line under it: "18.4 m". */
  width?: string
  /** Its height, written on a line beside it. */
  height?: string
  /** What the lines end in. */
  ends?: "slash" | "arrow" | "dot"
  /** Distance between the thing and its lines, in pixels. */
  offset?: number
}
const END = {
  slash: <path d="M-3.5 3.5 3.5-3.5" />,
  arrow: <path d="M6-3 0 0l6 3" />,
  dot: <circle r="2" fill="currentColor" stroke="none" />,
}
function Line({ ends, turn }: { ends: keyof typeof END; turn: boolean }) {
  // Each half is drawn from its end, so the line can be any length.
  const half = (far: boolean) => (
    <svg aria-hidden className={cn("min-h-0 min-w-0 flex-[1_1_0px] overflow-visible", turn ? "h-0 w-3" : "h-3 w-0")} fill="none" stroke="currentColor">
      {turn ? <line x1="6" x2="6" y1="0" y2="100%" /> : <line x1="0" x2="100%" y1="6" y2="6" />}
      <svg x={turn ? 6 : far ? "100%" : 0} y={turn ? (far ? "100%" : 0) : 6} className="overflow-visible"><g transform={`rotate(${(turn ? 90 : 0) + (far ? 180 : 0)})`}>{END[ends]}<path d="M0-6V6" className="opacity-50" /></g></svg>
    </svg>
  )
  return [half(false), half(true)] as const
}

/** Dimension lines, as on a drawing. Put them round anything whose size matters. */
export function Dimension({ children, width, height, ends = "slash", offset = 12, className, ...props }: DimensionProps) {
  const [a, b] = Line({ ends, turn: false })
  const [c, d] = Line({ ends, turn: true })
  return (
    <div data-slot="dimension" className={cn("inline-grid grid-cols-[minmax(0,1fr)_auto] text-[13px] tabular-nums", className)} {...props}>
      <div className="min-w-0 [&>:only-child]:align-top">{children}</div>
      {height && <div role="note" aria-label={`Height ${height}`} className="flex flex-col items-center gap-1.5 text-quiet" style={{ marginInlineStart: offset }}>{c}<span className="text-foreground [writing-mode:vertical-rl]">{height}</span>{d}</div>}
      {width && <div role="note" aria-label={`Width ${width}`} className="col-start-1 flex items-center gap-1.5 text-quiet" style={{ marginBlockStart: offset }}>{a}<span className="whitespace-nowrap text-foreground">{width}</span>{b}</div>}
    </div>
  )
}
