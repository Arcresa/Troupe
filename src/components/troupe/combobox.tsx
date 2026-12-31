"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"
import { focusRing } from "@/components/troupe/button"
import { type CommandItem, CommandList } from "@/components/troupe/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/troupe/popover"
import { cn } from "@/lib/utils"

interface Shared {
  /** Names the control. */
  label: string
  items: readonly CommandItem[]
  placeholder?: string
  disabled?: boolean
  /** Ids from Field, to tie it to a visible label and hint. */
  id?: string
  "aria-describedby"?: string
  "aria-invalid"?: true
  className?: string
}

const box = cn("flex min-h-10 w-full min-w-0 items-center gap-2 rounded-lg border border-input/80 bg-background px-3.5 text-start text-sm transition-colors duration-150 hover:border-input disabled:opacity-50 aria-invalid:border-2 aria-invalid:border-destructive", focusRing)

export interface ComboboxProps extends Shared {
  value: string | null
  onValueChange: (value: string) => void
}

/** One choice from a long list, found by typing. For fewer than ten options, use Select. */
export function Combobox({ label, items, value, onValueChange, placeholder = "Choose one", className, ...control }: ComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const now = items.find((i) => i.value === value)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger aria-label={`${label}: ${now?.label ?? placeholder}`} data-slot="combobox" className={cn(box, className)} {...control}>
        <span className={cn("min-w-0 flex-1 truncate", !now && "text-quiet")}>{now?.label ?? placeholder}</span>
        <ChevronDown aria-hidden className="size-4 shrink-0 text-quiet" />
      </PopoverTrigger>
      <PopoverContent align="start" aria-label={label} className="max-h-80 w-(--radix-popover-trigger-width) min-w-56 overflow-hidden p-0">
        <CommandList autoFocus label={`Search ${label.toLowerCase()}`} items={items} selected={value ? [value] : []} onSelect={(v) => (onValueChange(v), setOpen(false))} className="max-h-80" />
      </PopoverContent>
    </Popover>
  )
}
