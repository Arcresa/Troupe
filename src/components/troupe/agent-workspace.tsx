"use client"

import * as React from "react"
import { Menu as MenuIcon, PanelRight, Plus } from "lucide-react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentIdentity } from "@/components/troupe/agent-identity"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { Badge } from "@/components/troupe/badge"
import { Button, focusRing } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/troupe/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/troupe/tabs"
import { cn } from "@/lib/utils"

export interface WorkspaceAgent { agent: Agent; state: AgentState; activity?: string }
export interface WorkspaceThread { id: string; title: string; agentId: string; state?: AgentState }
export interface WorkspacePanel { value: string; label: string; count?: number; content: React.ReactNode }

export interface AgentWorkspaceProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  /** Shown at the top of the sidebar: a logo or product name. */
  brand: React.ReactNode
  agents: WorkspaceAgent[]
  agentId: string
  onAgentChange: (id: string) => void
  threads: WorkspaceThread[]
  threadId?: string
  onThreadChange: (id: string) => void
  onNewThread: () => void
  onNewAgent?: () => void
  /** Plan, team, files, activity: whatever this product needs beside the talk. */
  panels: WorkspacePanel[]
  panel?: string
  onPanelChange?: (value: string) => void
  /** Run controls, model and context, in the header. */
  toolbar?: React.ReactNode
  /** Set to false when the page around it already has a main element. */
  landmark?: boolean
  /** The conversation, usually an AgentChat. */
  children: React.ReactNode
}

/**
 * Everything together: who you can work with, the conversation, and the evidence.
 * Three columns when there is room; the sides become sheets when there is not.
 * It measures itself, not the window, so it can live inside another product.
 */
export function AgentWorkspace({ brand, agents, agentId, onAgentChange, threads, threadId, onThreadChange, onNewThread, onNewAgent, panels, panel, onPanelChange, toolbar, landmark = true, className, children, ...props }: AgentWorkspaceProps) {
  const [menu, setMenu] = React.useState(false)
  const [ownTab, setTab] = React.useState(panels[0]?.value)
  const tab = panel ?? ownTab
  const Main = landmark ? "main" : "div"
  const current = agents.find((a) => a.agent.id === agentId) ?? agents[0]
  const needy = agents.filter((a) => a.state === "waiting" && a.agent.id !== agentId)

  const nav = (
    <nav aria-label="Workspace" className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-3">
      <Button variant="secondary" onClick={() => (onNewThread(), setMenu(false))} className="justify-start"><Plus /> New conversation</Button>
      <div className="grid gap-1">
        <div className="flex items-center justify-between ps-2">
          <h2 className="text-[13px] font-medium text-quiet">Agents</h2>
          {onNewAgent && <IconButton size="icon-xs" label="Create an agent" onClick={onNewAgent}><Plus /></IconButton>}
        </div>
        <ul role="list" className="grid grid-cols-[minmax(0,1fr)] gap-0.5">
          {agents.map(({ agent, state, activity }) => (
            <li key={agent.id}>
              <AgentScope agent={agent} state={state} asChild>
                <Button variant="bare" aria-current={agent.id === agentId || undefined} onClick={() => (onAgentChange(agent.id), setMenu(false))} className={cn("flex w-full items-center gap-2.5 rounded-lg p-1.5 text-start transition-colors duration-100 hover:bg-accent aria-[current]:bg-card aria-[current]:shadow-[0_0_0_1px_var(--border)]", focusRing)}>
                  <AgentAvatar agent={agent} state={state} size={36} decorative />
                  <span className="grid min-w-0"><span className="truncate text-sm font-medium">{agent.name}</span><AgentStateLabel state={state}>{activity}</AgentStateLabel></span>
                </Button>
              </AgentScope>
            </li>
          ))}
        </ul>
      </div>
      <div className="grid gap-1">
        <h2 className="ps-2 text-[13px] font-medium text-quiet">Conversations</h2>
        <ul role="list" className="grid grid-cols-[minmax(0,1fr)] gap-0.5">
          {threads.map((t) => {
            const who = agents.find((a) => a.agent.id === t.agentId)?.agent
            return (
              <li key={t.id}>
                <Button variant="bare" aria-current={t.id === threadId || undefined} onClick={() => (onThreadChange(t.id), setMenu(false))} className={cn("flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2 text-start text-sm transition-colors duration-100 hover:bg-accent aria-[current]:bg-accent aria-[current]:font-medium", focusRing)}>
                  {who && <AgentAvatar agent={who} size={20} decorative />}
                  <span className="truncate">{t.title}<span className="sr-only">, with {who?.name}</span></span>
                </Button>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
  const side = (id: string) => (
    <Tabs key={id} value={tab} onValueChange={(v) => (setTab(v), onPanelChange?.(v))} className="min-h-0 flex-1 gap-0">
      <TabsList aria-label="Details" className="shrink-0 px-2 pt-1">
        {panels.map((p) => <TabsTrigger key={p.value} value={p.value} className="px-2.5">{p.label}{p.count ? <Badge className="px-1.5 py-0">{p.count}</Badge> : null}</TabsTrigger>)}
      </TabsList>
      {panels.map((p) => <TabsContent key={p.value} value={p.value} className="min-h-0 overflow-y-auto p-3 focus-visible:-outline-offset-2">{p.content}</TabsContent>)}
    </Tabs>
  )

  return (
    <AgentScope agent={current.agent} state={current.state} data-slot="agent-workspace" className={cn("@container h-full min-h-0 overflow-hidden bg-background text-foreground", className)} {...props}>
      <div className="grid h-full min-h-0 grid-cols-[minmax(0,1fr)] @3xl:grid-cols-[15rem_minmax(0,1fr)] @6xl:grid-cols-[16rem_minmax(0,1fr)_23rem]">
        <aside aria-label="Sidebar" className="flex min-h-0 flex-col border-e border-border bg-muted @max-3xl:hidden">
          <div className="flex min-h-14 items-center px-5">{brand}</div>
          {nav}
        </aside>
        <div className="flex min-h-0 min-w-0 flex-col">
          <header className="flex min-h-14 flex-wrap items-center gap-x-2 gap-y-1 border-b border-border px-3 py-1.5">
            <Sheet open={menu} onOpenChange={setMenu}>
              <SheetTrigger asChild><Button variant="ghost" size="icon-sm" aria-label="Open menu" className="@3xl:hidden"><MenuIcon /></Button></SheetTrigger>
              <SheetContent side="start" title="Menu" hideTitle className="gap-0 p-0"><div className="flex min-h-14 items-center px-5">{brand}</div>{nav}</SheetContent>
            </Sheet>
            <AgentIdentity agent={current.agent} state={current.state} activity={current.activity} size="sm" className="me-auto" />
            {needy.length > 0 && <Button size="sm" variant="outline" onClick={() => onAgentChange(needy[0].agent.id)}><AgentAvatar agent={needy[0].agent} state="waiting" size={22} decorative />{needy.length === 1 ? `${needy[0].agent.name} needs you` : `${needy.length} agents need you`}</Button>}
            {toolbar}
            <Sheet>
              <SheetTrigger asChild><Button variant="ghost" size="icon-sm" aria-label="Open details" className="@6xl:hidden"><PanelRight className="rtl:-scale-x-100" /></Button></SheetTrigger>
              <SheetContent side="end" title="Details" className="gap-2 px-0 pb-0 [&>div:first-child]:px-4">{side("sheet")}</SheetContent>
            </Sheet>
          </header>
          <Main className="flex min-h-0 flex-1 flex-col">{children}</Main>
        </div>
        <aside aria-label="Details" className="flex min-h-0 flex-col border-s border-border @max-6xl:hidden">{side("column")}</aside>
      </div>
    </AgentScope>
  )
}
