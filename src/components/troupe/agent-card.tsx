"use client"

import * as React from "react"
import { Slot } from "radix-ui"
import { cn } from "@/lib/utils"

/**
 * A tray: a soft, borderless surface that holds something an agent did.
 * Put an AgentPanel inside for anything worth reading closely.
 */
export function AgentCard({ className, asChild, ...props }: React.ComponentProps<"div"> & { /** Make your own element the tray. */ asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "div"
  return <Comp data-slot="agent-card" className={cn("rounded-xl bg-muted text-foreground", className)} {...props} />
}

/** The lit surface inside a tray. Its corners follow the tray's, so the two read as one object. */
export function AgentPanel({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="agent-panel" className={cn("m-1 rounded-lg border border-border bg-card p-3 text-card-foreground", className)} {...props} />
}
