import * as React from "react"
import { cn } from "@/lib/utils"

/** Plain surface. Agent-owned surfaces use AgentCard, whose square corner points at the agent. */
export function Card({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card" className={cn("rounded-lg border border-border bg-card text-card-foreground", className)} {...props} />
}
