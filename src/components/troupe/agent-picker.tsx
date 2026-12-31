"use client"

import { RadioGroup as R } from "radix-ui"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface AgentPickerProps {
  agents: (Agent & { state?: AgentState })[]
  value: string
  onValueChange: (id: string) => void
  label: string
  className?: string
}

/** Choose who to work with. One tab stop, arrow keys to move, like any radio group. */
export function AgentPicker({ agents, value, onValueChange, label, className }: AgentPickerProps) {
  return (
    <R.Root value={value} onValueChange={onValueChange} aria-label={label} data-slot="agent-picker" className={cn("grid grid-cols-[repeat(auto-fill,minmax(min(100%,13rem),1fr))] gap-2", className)}>
      {agents.map((a) => (
        <AgentScope key={a.id} agent={a} state={a.state} asChild>
          <R.Item value={a.id} disabled={a.state === "offline"} aria-label={`${a.name}${a.role ? `, ${a.role}` : ""}`} className={cn("flex items-center gap-3 tp-press rounded-xl border border-border p-3 text-start hover:border-input/70 data-[state=checked]:border-agent-ink data-[state=checked]:bg-agent-soft data-[state=checked]:outline-1 data-[state=checked]:-outline-offset-1 data-[state=checked]:outline-agent-ink disabled:opacity-60", focusRing)}>
            <AgentAvatar agent={a} state={a.state} size={44} decorative />
            <span className="grid min-w-0">
              <span className="truncate text-sm font-semibold">{a.name}</span>
              <span className="truncate text-[13px] text-quiet">{a.role}</span>
              {a.state && a.state !== "idle" && <AgentStateLabel state={a.state} />}
            </span>
          </R.Item>
        </AgentScope>
      ))}
    </R.Root>
  )
}
