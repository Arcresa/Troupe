"use client"

import * as React from "react"
import { Search } from "lucide-react"
import type { Agent } from "@/lib/troupe/agent"
import { AgentListing } from "@/components/troupe/agent-listing"
import { Button } from "@/components/troupe/button"
import { EmptyState } from "@/components/troupe/empty-state"
import { FilterBar, type FilterValue } from "@/components/troupe/filter-bar"
import { InputGroup, InputGroupInput, InputGroupText } from "@/components/troupe/input-group"
import { cn } from "@/lib/utils"

export interface DirectoryAgent { agent: Agent; about: string; skills: string[]; /** Which part of the work it belongs to: "Design". */ field: string; by: string; fact?: string; added?: boolean }
export interface AgentDirectoryProps extends Omit<React.ComponentProps<"div">, "title"> {
  title?: string
  intro?: string
  agents: DirectoryAgent[]
  onAdd: (id: string) => void
  onOpen: (id: string) => void
  /** Offers to make one when nobody fits. */
  onCreate?: () => void
}
/** Every agent a studio could take on, to look through by what they are good at. */
export function AgentDirectory({ title = "Who do you need?", intro, agents, onAdd, onOpen, onCreate, className, ...props }: AgentDirectoryProps) {
  const [words, setWords] = React.useState("")
  const [filter, setFilter] = React.useState<FilterValue>({})
  const has = (key: "field" | "by" | "skill", a: DirectoryAgent) => { const f = filter[key]; return !f?.length || (key === "skill" ? a.skills.some((s) => f.includes(s)) : f.includes(a[key])) }
  const q = words.trim().toLowerCase()
  const shown = agents.filter((a) => (["field", "by", "skill"] as const).every((k) => has(k, a)) && (!q || [a.agent.name, a.agent.role, a.about, ...a.skills].join(" ").toLowerCase().includes(q)))
  const options = (get: (a: DirectoryAgent) => string[]) => [...new Set(agents.flatMap(get))].sort().map((v) => ({ value: v, label: v, count: agents.filter((a) => get(a).includes(v)).length }))
  return (
    <div data-slot="agent-directory" className={cn("@container min-w-0 bg-background text-sm text-foreground", className)} {...props}>
      <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 p-6 pb-8 @3xl:p-10">
        <div className="grid gap-3"><h1 className="max-w-[14ch] font-heading text-[clamp(2.5rem,7cqw,4.75rem)] leading-[0.96] font-medium text-balance">{title}</h1>{intro && <p className="max-w-[52ch] text-base text-quiet">{intro}</p>}</div>
        {onCreate && <Button size="lg" variant="outline" onClick={onCreate}>Make your own</Button>}
      </header>
      <div className="grid gap-6 px-6 pb-10 @3xl:px-10">
        <FilterBar label="agents" value={filter} onValueChange={setFilter} count={shown.length} filters={[{ id: "field", label: "Part of the work", options: options((a) => [a.field]) }, { id: "skill", label: "Good at", options: options((a) => a.skills) }, { id: "by", label: "Made by", options: options((a) => [a.by]) }]}>
          <InputGroup className="w-full @xl:w-72"><InputGroupText aria-hidden><Search /></InputGroupText><InputGroupInput type="search" aria-label="Search agents" placeholder="Daylight, letters, costs…" value={words} onChange={(e) => setWords(e.target.value)} /></InputGroup>
        </FilterBar>
        {shown.length ? (
          <ul role="list" className="grid gap-4 @xl:grid-cols-2 @4xl:grid-cols-3">{shown.map((a) => <li key={a.agent.id} className="grid"><AgentListing headingLevel={2} agent={a.agent} about={a.about} skills={a.skills} by={a.by} fact={a.fact} added={a.added} onAdd={() => onAdd(a.agent.id)} onSelect={() => onOpen(a.agent.id)} /></li>)}</ul>
        ) : <EmptyState title="Nobody fits all of that" actions={<Button variant="outline" onClick={() => (setFilter({}), setWords(""))}>Show everyone</Button>}>Take a filter off{onCreate ? ", or make an agent of your own" : ""}.</EmptyState>}
      </div>
    </div>
  )
}
