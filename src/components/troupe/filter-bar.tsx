"use client"

import * as React from "react"
import { ChevronDown, X } from "lucide-react"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { Button, focusRing } from "@/components/troupe/button"
import { Checkbox } from "@/components/troupe/checkbox"
import { Label } from "@/components/troupe/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/troupe/popover"
import { cn } from "@/lib/utils"

export interface FilterGroup { id: string; label: string; options: { value: string; label: string; count?: number }[] }
export type FilterValue = Record<string, string[]>
export interface FilterBarProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  /** What is being filtered: "agents". */
  label: string
  filters: FilterGroup[]
  value: FilterValue
  onValueChange: (value: FilterValue) => void
  /** How many are left. Announced when it changes. */
  count?: number
  /** At the start of the row, such as a search box. */
  children?: React.ReactNode
}
/** Narrows a list by several things at once. What is chosen stays in sight and can be taken off one by one. */
export function FilterBar({ label, filters, value, onValueChange, count, className, children, ...props }: FilterBarProps) {
  useAnnounce()
  const chips = filters.flatMap((f) => (value[f.id] ?? []).map((v) => ({ f, v, name: f.options.find((o) => o.value === v)?.label ?? v })))
  const was = React.useRef(count)
  React.useEffect(() => {
    if (count !== undefined && was.current !== count) announce(`${count} ${label}`)
    was.current = count
  }, [count, label])
  const toggle = (id: string, v: string) => { const now = value[id] ?? []; onValueChange({ ...value, [id]: now.includes(v) ? now.filter((x) => x !== v) : [...now, v] }) }
  return (
    <div role="group" aria-label={`Filter ${label}`} data-slot="filter-bar" className={cn("grid min-w-0 gap-2.5 text-sm", className)} {...props}>
      <div className="flex flex-wrap items-center gap-2">
        {children}
        {filters.map((f) => {
          const n = value[f.id]?.length ?? 0
          return (
            <Popover key={f.id}>
              <PopoverTrigger asChild><Button variant="outline" size="sm" className="h-10">{f.label}{n > 0 && <span className="tp-land grid h-5 min-w-5 place-items-center bg-primary px-1 text-[12px] text-primary-foreground tabular-nums">{n}</span>}<ChevronDown className="text-quiet" /></Button></PopoverTrigger>
              <PopoverContent align="start" aria-label={f.label} className="max-h-80 w-60 overflow-y-auto p-1.5">
                {f.options.map((o) => <Label key={o.value} className="flex min-h-9 items-center gap-2.5 rounded-sm px-2.5 text-[length:inherit] font-normal hover:bg-accent"><Checkbox checked={value[f.id]?.includes(o.value) ?? false} onCheckedChange={() => toggle(f.id, o.value)} /><span className="min-w-0 flex-1">{o.label}</span>{o.count !== undefined && <span className="text-quiet tabular-nums">{o.count}</span>}</Label>)}
              </PopoverContent>
            </Popover>
          )
        })}
      </div>
      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {chips.map(({ f, v, name }) => <Button variant="bare" key={f.id + v} aria-label={`Take off ${f.label}: ${name}`} onClick={() => toggle(f.id, v)} className={cn("tp-press tp-arrive inline-flex h-7 max-w-full items-center gap-1.5 rounded-sm bg-secondary px-2 text-[13px] font-medium hover:bg-accent", focusRing)}><span className="truncate">{name}</span><X aria-hidden className="size-3.5 shrink-0" /></Button>)}
          <Button variant="link" size="sm" className="ms-1 text-[13px]" onClick={() => onValueChange({})}>Clear all</Button>
        </div>
      )}
    </div>
  )
}
