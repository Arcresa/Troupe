"use client"

import * as React from "react"
import { Button, focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface SuggestionsProps extends Omit<React.ComponentProps<"ul">, "onSelect"> {
  items: string[]
  onSelect: (text: string) => void
  label?: string
}

/** Ready-made first messages. Each one is written the way a person would say it. */
export function Suggestions({ items, onSelect, label = "Suggestions", className, ...props }: SuggestionsProps) {
  return (
    <ul aria-label={label} data-slot="suggestions" className={cn("flex flex-wrap gap-2", className)} {...props}>
      {items.map((text, i) => (
        <li key={text} className="tp-arrive" style={{ animationDelay: `${i * 45}ms` }}>
          <Button variant="bare" onClick={() => onSelect(text)} className={cn("tp-press min-h-9 rounded-md border border-input/60 px-4 py-1.5 text-start text-sm hover:border-input hover:bg-muted", focusRing)}>{text}</Button>
        </li>
      ))}
    </ul>
  )
}
