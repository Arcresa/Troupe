"use client"

import * as React from "react"
import { inputStyles } from "@/components/troupe/input"
import { cn } from "@/lib/utils"

/** Grows with its text where the browser supports field-sizing, and scrolls where it does not. */
export function Textarea({ className, rows = 3, ...props }: React.ComponentProps<"textarea">) {
  return <textarea data-slot="textarea" rows={rows} className={cn(inputStyles, "field-sizing-content max-h-[12lh] min-h-[3lh] resize-y py-2 leading-relaxed", className)} {...props} />
}
