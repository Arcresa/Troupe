"use client"

import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/troupe/select"

export interface ModelOption { value: string; label: string; description?: string }

export function ModelSelect({ models, value, onValueChange }: { models: ModelOption[]; value: string; onValueChange: (v: string) => void }) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger variant="ghost" aria-label="Model"><span>{models.find((m) => m.value === value)?.label ?? "Choose a model"}</span></SelectTrigger>
      <SelectContent>{models.map((m) => <SelectItem key={m.value} value={m.value} description={m.description}>{m.label}</SelectItem>)}</SelectContent>
    </Select>
  )
}
