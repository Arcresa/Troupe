"use client"

import * as React from "react"
import { ArrowRight, Ellipsis, Plus } from "lucide-react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { useFlip } from "@/hooks/troupe/use-flip"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { Badge } from "@/components/troupe/badge"
import { Button, focusRing } from "@/components/troupe/button"
import { Menu, MenuContent, MenuItem, MenuLabel, MenuTrigger } from "@/components/troupe/menu"
import { cn } from "@/lib/utils"

export interface BoardTask {
  id: string
  column: string
  title: string
  /** Who does it. A task without an agent waits for one. */
  agent?: Agent
  state?: AgentState
  activity?: string
  /** Written out: "Thursday". */
  due?: string
  tags?: string[]
}
export interface TaskBoardProps extends Omit<React.ComponentProps<"section">, "onSelect"> {
  /** Names the board: "Harbour Library". */
  label: string
  columns: { id: string; title: string; /** More than this is too much at once. */ limit?: number }[]
  tasks: BoardTask[]
  onMove: (id: string, column: string) => void
  onSelect?: (id: string) => void
  onAdd?: (column: string) => void
}
/** Tasks in columns, for people and agents alike. Drag a card, or move it from its menu. */
export function TaskBoard({ label, columns, tasks, onMove, onSelect, onAdd, className, ...props }: TaskBoardProps) {
  useAnnounce()
  const [held, setHeld] = React.useState<string | null>(null)
  const [over, setOver] = React.useState<string | null>(null)
  const list = useFlip<HTMLDivElement>(tasks.map((t) => t.id + t.column).join())
  const move = (t: BoardTask, to: string) => {
    if (t.column === to) return
    onMove(t.id, to)
    announce(`${t.title} is now in ${columns.find((c) => c.id === to)?.title}`)
  }
  return (
    <section aria-label={label} data-slot="task-board" className={cn("wrap-anywhere min-w-0 text-sm", className)} {...props}>
      <div ref={list} className="flex gap-3 overflow-x-auto pb-2">
        {columns.map((c) => {
          const here = tasks.filter((t) => t.column === c.id)
          const full = c.limit !== undefined && here.length > c.limit
          return (
            <section key={c.id} aria-label={`${c.title}, ${here.length} ${here.length === 1 ? "task" : "tasks"}`} onDragOver={(e) => held && (e.preventDefault(), over !== c.id && setOver(c.id))} onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(null)} onDrop={(e) => { e.preventDefault(); const t = tasks.find((x) => x.id === held); if (t) move(t, c.id); setHeld(null); setOver(null) }} className={cn("relative flex min-h-64 w-72 shrink-0 grow basis-0 flex-col gap-2 bg-muted p-2 transition-colors duration-150", over === c.id && "bg-accent")}>
              <header className="flex min-h-8 items-center justify-between gap-2 px-1.5"><h3 className="font-semibold">{c.title}</h3><span className={cn("text-[13px] tabular-nums", full ? "font-medium text-alarm" : "text-quiet")}>{here.length}{c.limit !== undefined && ` of ${c.limit}`}{full && <span className="sr-only">, too many</span>}</span></header>
              <ul role="list" className="grid content-start gap-2">
                {here.map((t) => (
                  <AgentScope key={t.id} agent={t.agent} state={t.state} asChild>
                    <li data-flip={t.id} draggable onDragStart={(e) => (e.dataTransfer.setData("text/plain", t.title), (e.dataTransfer.effectAllowed = "move"), setHeld(t.id))} onDragEnd={() => (setHeld(null), setOver(null))} className={cn("group/task relative grid gap-2.5 rounded-lg border bg-card p-3 transition-[opacity,border-color] duration-150", t.state === "waiting" ? "border-agent-line bg-agent-soft" : "border-border hover:border-input", held === t.id && "opacity-40")}>
                      <div className="flex items-start gap-2">
                        {onSelect ? <Button variant="bare" onClick={() => onSelect(t.id)} className={cn("min-w-0 flex-1 text-start font-medium after:absolute after:inset-0", focusRing)}>{t.title}</Button> : <p className="min-w-0 flex-1 font-medium">{t.title}</p>}
                        <Menu>
                          <MenuTrigger asChild><Button variant="ghost" size="icon-xs" aria-label={`Move ${t.title}`} className="relative z-1 -me-1 text-quiet"><Ellipsis /></Button></MenuTrigger>
                          <MenuContent align="end"><MenuLabel>Move to</MenuLabel>{columns.filter((x) => x.id !== t.column).map((x) => <MenuItem key={x.id} onSelect={() => move(t, x.id)}><ArrowRight className="rtl:rotate-180" />{x.title}</MenuItem>)}</MenuContent>
                        </Menu>
                      </div>
                      {t.tags && t.tags.length > 0 && <p className="flex flex-wrap gap-1.5">{t.tags.map((g) => <Badge key={g} variant="outline">{g}</Badge>)}</p>}
                      <p className="flex min-h-6 items-center gap-2 text-[13px]">
                        {t.agent ? <><AgentAvatar agent={t.agent} state={t.state} size={24} decorative /><span className="min-w-0 flex-1 truncate"><span className={cn(t.state && t.state !== "idle" && "sr-only")}>{t.agent.name}</span>{t.state && t.state !== "idle" && <AgentStateLabel state={t.state}>{t.activity}</AgentStateLabel>}</span></> : <span className="flex-1 text-quiet">Nobody yet</span>}
                        {t.due && <span className="shrink-0 text-quiet">{t.due}</span>}
                      </p>
                    </li>
                  </AgentScope>
                ))}
              </ul>
              {onAdd && <Button variant="ghost" size="sm" className="justify-start text-quiet" onClick={() => onAdd(c.id)} aria-label={`Add a task to ${c.title}`}><Plus /> Add</Button>}
            </section>
          )
        })}
      </div>
    </section>
  )
}
