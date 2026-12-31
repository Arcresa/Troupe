"use client"

import * as React from "react"
import { Label as L } from "radix-ui"
import { cn } from "@/lib/utils"

export function Label({ className, ...props }: React.ComponentProps<typeof L.Root>) {
  return <L.Root data-slot="label" className={cn("text-sm font-medium", className)} {...props} />
}
