"use client"

import * as React from "react"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

/** The look every box to type in shares. */
export const inputStyles = cn(
  "w-full min-w-0 rounded-lg border border-input/80 bg-background px-3.5 transition-[border-color] duration-150 hover:border-input text-base text-foreground placeholder:text-quiet sm:text-sm",
  "disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:border-2",
  // One short shake when what was typed turns out to be wrong.
  "aria-invalid:animate-[tp-nudge_300ms_ease-out] motion-reduce:aria-invalid:animate-none",
  focusRing,
  "focus-visible:outline-offset-0"
)

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input data-slot="input" className={cn(inputStyles, "h-10", className)} {...props} />
}
