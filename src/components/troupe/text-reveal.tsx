"use client"

import * as React from "react"
import { useSeen } from "@/hooks/troupe/use-seen"
import { isStill } from "@/hooks/troupe/use-steps"
import { cn } from "@/lib/utils"

export interface TextRevealProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** Plain words. */
  children: string
  /** Words out of the dots, one letter at a time, or letters that look for their place. */
  how?: "words" | "letters" | "search"
  /** Milliseconds between two words or letters. */
  pace?: number
  /** Milliseconds before it begins. */
  delay?: number
}
const LOST = "▖▗▘▝▚▞▙▟"

/** A line that arrives when it is first seen. Screen readers get the whole line at once. */
export function TextReveal({ children, how = "words", pace, delay = 0, className, ...props }: TextRevealProps) {
  const { ref, seen } = useSeen<HTMLSpanElement>()
  const [n, setN] = React.useState(0)
  const bits = React.useMemo(() => (how === "words" ? children.split(/(\s+)/) : [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(children)].map((s) => s.segment)), [children, how])
  const every = pace ?? (how === "words" ? 70 : how === "letters" ? 28 : 34)
  React.useEffect(() => {
    if (!seen) return
    if (isStill()) return setN(Infinity)
    setN(0)
    let t: ReturnType<typeof setInterval>
    const wait = setTimeout(() => { let k = 0; t = setInterval(() => (setN(++k), k > bits.length + 6 && clearInterval(t)), Math.max(8, every)) }, delay)
    return () => (clearTimeout(wait), clearInterval(t))
  }, [seen, bits, every, delay])
  return (
    <span ref={ref} data-slot="text-reveal" className={className} {...props}>
      <span className="sr-only">{children}</span>
      {/* Every letter has its place from the start, so nothing around it moves. */}
      <span aria-hidden>
        {bits.map((b, i) => {
          if (/^\s+$/.test(b)) return " "
          const on = i < n
          const lost = how === "search" && on && i > n - 6 && n < Infinity
          return <span key={i} className={cn("relative", how === "words" && on && "tp-arrive", !on && "opacity-0", lost && "text-transparent")}>{b}{lost && <span className="absolute inset-0 overflow-hidden text-center text-agent-ink">{LOST[(i * 5 + n) % LOST.length]}</span>}</span>
        })}
      </span>
    </span>
  )
}
