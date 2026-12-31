"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"
import { buttonVariants } from "@/components/troupe/button"
import { CommandList } from "@/components/troupe/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/troupe/popover"
import { cn } from "@/lib/utils"

export interface ModelInfo {
  value: string
  name: string
  /** Who makes it. Models stand together under it. */
  maker: string
  /** What it is good at, in a few words. */
  good?: string
  /** From 1 to 3. */
  speed?: number
  cost?: number
  icon?: React.ReactNode
  disabled?: boolean
}
const LEVEL = ["", "low", "medium", "high"]
const Dots = ({ n }: { n: number }) => <span aria-hidden className="inline-flex gap-0.5 align-middle">{[1, 2, 3].map((i) => <span key={i} className={cn("size-1.5", i <= n ? "bg-foreground" : "bg-input/50")} />)}</span>
/** Choose from many models by typing. Compares them by what matters to people: what for, how fast, how dear. For three or four, use ModelSelect. */
export function ModelPicker({ models, value, onValueChange, label = "Model", className }: { models: ModelInfo[]; value: string; onValueChange: (value: string) => void; label?: string; className?: string }) {
  const [open, setOpen] = React.useState(false)
  const now = models.find((m) => m.value === value)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger data-slot="model-picker" aria-label={`${label}: ${now?.name ?? "nothing chosen"}`} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "max-w-full px-2.5 text-quiet", className)}>{now?.icon}<span className="truncate">{now?.name ?? "Choose a model"}</span><ChevronDown /></PopoverTrigger>
      <PopoverContent align="start" aria-label={label} className="h-80 w-[min(25rem,calc(100vw-1.5rem))] overflow-hidden p-0">
        <CommandList
          autoFocus label={`Search ${label.toLowerCase()}s`} placeholder="Search by name, maker or use" selected={[value]} onSelect={(v) => (onValueChange(v), setOpen(false))}
          items={models.map((m) => ({ value: m.value, label: m.name, group: m.maker, icon: m.icon, disabled: m.disabled, description: m.good, keywords: m.maker, note: (m.speed || m.cost) && <span className="grid shrink-0 gap-0.5 text-end text-[13px] text-quiet">{m.speed && <span>Speed <Dots n={m.speed} /><span className="sr-only">{LEVEL[m.speed]}</span></span>}{m.cost && <span>Cost <Dots n={m.cost} /><span className="sr-only">{LEVEL[m.cost]}</span></span>}</span> }))}
          className="h-full"
        />
      </PopoverContent>
    </Popover>
  )
}
