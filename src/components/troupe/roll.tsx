"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/** Text that rolls when it changes. Still on first sight, so a page never arrives moving. */
export function Roll({ children, className }: { children: string | number; className?: string }) {
  const [first] = React.useState(children)
  const [moved, setMoved] = React.useState(false)
  if (!moved && children !== first) setMoved(true)
  return <span key={children} className={cn("inline-block max-w-full truncate align-bottom tabular-nums", moved && "tp-roll", className)}>{children}</span>
}
