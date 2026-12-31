import * as React from "react"
import { cn } from "@/lib/utils"

export interface StampProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** One or two words: "Approved". */
  children: string
  /** A small line under it: a date, a name. */
  detail?: string
  /** What it says about the thing it is on. */
  kind?: "neutral" | "good" | "bad" | "agent"
  /** The outline. */
  shape?: "box" | "round"
  /** How crooked it was put down, in degrees. */
  tilt?: number
  /** How dry the ink is, from 0 to 1. */
  worn?: number
}
const INK = { neutral: "text-foreground", good: "text-success", bad: "text-alarm", agent: "text-agent-ink" }

/** A rubber stamp on a drawing. It comes down once, when it appears. */
export function Stamp({ children, detail, kind = "neutral", shape = "box", tilt = -7, worn = 0.35, className, style, ...props }: StampProps) {
  // Dry ink leaves out dots, more of them the drier it is.
  const mask = worn < 0.12 ? undefined : `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.55' numOctaves='2' seed='${children.length + 3}'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 9 0 0 0 ${(-1.4 - worn * 3.2).toFixed(2)}'/></filter><rect width='160' height='160' filter='url(#n)'/></svg>`)}")`
  return (
    <div
      data-slot="stamp" style={{ rotate: `${tilt}deg`, maskImage: mask, ...style }}
      className={cn("inline-grid place-content-center border-[3px] border-current text-center uppercase tp-stamp", shape === "round" ? "size-36 rounded-full outline-1 -outline-offset-8 outline-current" : "min-w-36 px-5 py-2.5 outline-1 -outline-offset-6 outline-current", INK[kind], className)}
      {...props}
    >
      <span className={cn("font-heading leading-none font-semibold tracking-normal", shape === "round" ? "text-lg" : "text-2xl")}>{children}</span>
      {detail && <span className="pt-1 text-[13px] leading-tight font-medium normal-case">{detail}</span>}
    </div>
  )
}
