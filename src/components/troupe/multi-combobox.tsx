"use client"

import * as React from "react"
import { ChevronDown, X } from "lucide-react"
import { announce } from "@/hooks/troupe/use-announce"
import { focusRing } from "@/components/troupe/button"
import { type CommandItem, CommandList } from "@/components/troupe/command"
import { IconButton } from "@/components/troupe/icon-button"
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

export interface MultiComboboxProps extends Shared {
  value: string[]
  onValueChange: (value: string[]) => void
}

/** Several choices from a long list. The chosen ones stand in the box and can be removed there. */
export function MultiCombobox({ label, items, value, onValueChange, placeholder = "Add", disabled, className, ...control }: MultiComboboxProps) {
  const chosen = value.map((v) => items.find((i) => i.value === v)).filter((i) => i !== undefined)
  const trigger = React.useRef<HTMLButtonElement>(null)
  const toggle = (v: string) => {
    const on = !value.includes(v)
    onValueChange(on ? [...value, v] : value.filter((x) => x !== v))
    announce(`${items.find((i) => i.value === v)?.label} ${on ? "added" : "removed"}`)
  }
  return (
    <div role="group" aria-label={label} data-slot="multi-combobox" className={cn("flex min-h-10 w-full flex-wrap items-center gap-1 rounded-lg border border-input/80 bg-background p-1", disabled && "tp-dim bg-muted", className)}>
      {chosen.map((i) => (
        <span key={i.value} className="flex max-w-full items-center gap-0.5 rounded-md bg-secondary ps-2.5 pe-0.5 text-[13px]">
          <span className="truncate py-1">{i.label}</span>
          <IconButton size="icon-xs" disabled={disabled} label={`Remove ${i.label}`} onClick={() => (toggle(i.value), trigger.current?.focus())}><X /></IconButton>
        </span>
      ))}
      <Popover>
        <PopoverTrigger ref={trigger} disabled={disabled} aria-label={`${placeholder}, ${label}`} className={cn("flex h-7.5 items-center gap-1.5 rounded-md px-2 text-sm text-quiet hover:bg-accent hover:text-foreground", focusRing)} {...control}>{placeholder}<ChevronDown aria-hidden className="size-4" /></PopoverTrigger>
        <PopoverContent align="start" aria-label={label} className="max-h-80 w-72 overflow-hidden p-0">
          <CommandList autoFocus label={`Search ${label.toLowerCase()}`} items={items} selected={value} onSelect={toggle} className="max-h-80" />
        </PopoverContent>
      </Popover>
    </div>
  )
}
