"use client"

import { type Autonomy, AUTONOMY_LEVELS } from "@/components/troupe/autonomy-picker"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/troupe/select"

export function AutonomySelect({ value, onValueChange }: { value: Autonomy; onValueChange: (v: Autonomy) => void }) {
  const level = AUTONOMY_LEVELS.find((l) => l.value === value)!
  return (
    <Select value={value} onValueChange={(v) => onValueChange(v as Autonomy)}>
      <SelectTrigger variant="ghost" aria-label="How much it may do alone"><span className="flex items-center gap-1.5"><level.icon aria-hidden className="size-4" />{level.label}</span></SelectTrigger>
      <SelectContent>{AUTONOMY_LEVELS.map((l) => <SelectItem key={l.value} value={l.value} description={l.description}>{l.label}</SelectItem>)}</SelectContent>
    </Select>
  )
}
