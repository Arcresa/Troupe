"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/** Two icons sharing one place. The change is seen, not just noticed later. */
export function Swap({ on, children, className }: { on: boolean; children: [React.ReactNode, React.ReactNode]; className?: string }) {
  return (
    <span className={cn("tp-swap", className)}>
      <span data-on={!on} className="inline-grid">{children[0]}</span>
      <span data-on={on} className="inline-grid">{children[1]}</span>
    </span>
  )
}
