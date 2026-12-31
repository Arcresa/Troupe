"use client"

import * as React from "react"
import { announce } from "@/hooks/troupe/use-announce"
import { Button, type ButtonProps } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface HoldButtonProps extends Omit<ButtonProps, "onClick" | "asChild"> {
  /** Called when it was held long enough. */
  onHold: () => void
  /** How long, in milliseconds. */
  ms?: number
}
/** Has to be held for a moment, so that nobody does it by accident. It fills with dots while it is held and empties when let go. Works with a finger, the space bar and Enter. */
export function HoldButton({ onHold, ms = 900, variant = "destructive", className, children, ...props }: HoldButtonProps) {
  const [held, setHeld] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const hint = React.useId()
  const down = () => {
    if (held) return
    setHeld(true)
    timer.current = setTimeout(() => (setHeld(false), onHold()), ms)
  }
  const up = (told?: boolean) => {
    if (!held) return
    clearTimeout(timer.current)
    setHeld(false)
    if (told) announce("Hold it a little longer")
  }
  React.useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <>
      <Button
        data-slot="hold-button" variant={variant} aria-describedby={hint} className={cn("relative touch-none overflow-hidden select-none", className)}
        onPointerDown={(e) => e.button === 0 && down()} onPointerUp={() => up(true)} onPointerLeave={() => up()} onPointerCancel={() => up()} onBlur={() => up()} onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => (e.key === " " || e.key === "Enter") && (e.preventDefault(), !e.repeat && down())} onKeyUp={(e) => (e.key === " " || e.key === "Enter") && (e.preventDefault(), up(true))}
        // A screen reader's own press comes without a pointer or a key. It has already asked twice.
        onClick={(e) => e.detail === 0 && !held && onHold()}
        {...props}
      >
        <span aria-hidden className="absolute inset-0 origin-left bg-background/45 [mask:var(--tp-dots-2)] rtl:origin-right" style={{ transform: `scaleX(${held ? 1 : 0})`, transition: held ? `transform ${ms}ms linear` : "transform 160ms ease-out" }} />
        <span className="relative inline-flex items-center gap-2">{children}</span>
      </Button>
      <span id={hint} className="sr-only">Hold to confirm</span>
    </>
  )
}
