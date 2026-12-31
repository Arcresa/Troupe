"use client"

import { AgentAvatar } from "@/components/troupe/agent-avatar"
import type { AgentPickerProps } from "@/components/troupe/agent-picker"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/troupe/select"
import { cn } from "@/lib/utils"

/** The same choice in the space of a toolbar. */
export function AgentSelect({ agents, value, onValueChange, label, className }: AgentPickerProps) {
  const current = agents.find((a) => a.id === value)
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger variant="ghost" aria-label={label} className={cn("ps-1", className)}>
        <span className="flex items-center gap-2">
          {current && <AgentAvatar agent={current} size={24} decorative />}
          <span className="truncate">{current?.name ?? "Choose an agent"}</span>
        </span>
      </SelectTrigger>
      <SelectContent>
        {agents.map((a) => (
          <SelectItem key={a.id} value={a.id} description={a.role} disabled={a.state === "offline"}>{a.name}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
