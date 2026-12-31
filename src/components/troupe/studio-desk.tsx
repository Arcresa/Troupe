"use client"

import * as React from "react"
import { PanelLeft, PanelRight } from "lucide-react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { AgentScope } from "@/components/troupe/agent-scope"
import { BackgroundRuns, type BackgroundRunsProps } from "@/components/troupe/background-runs"
import { Badge } from "@/components/troupe/badge"
import { Button } from "@/components/troupe/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/troupe/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/troupe/tabs"
import { Tree, type TreeNode } from "@/components/troupe/tree"
import { cn } from "@/lib/utils"

export interface StudioDeskProps extends Omit<React.ComponentProps<"div">, "title" | "onSelect"> {
  /** The project's name. */
  project: React.ReactNode
  agent: Agent
  state?: AgentState
  /** Sheets, views and models, in folders. */
  files: TreeNode[]
  fileId: string
  onFileChange: (id: string) => void
  defaultOpen?: string[]
  /** What helps with the open drawing: the talk, checks, issues, materials. */
  panels: { value: string; label: string; count?: number; content: React.ReactNode }[]
  panel?: string
  onPanelChange?: (value: string) => void
  /** Work that goes on while people draw. */
  runs?: BackgroundRunsProps
  /** Tools beside the project's name. */
  toolbar?: React.ReactNode
  /** Set to false when the page around it already has a main element. */
  landmark?: boolean
  /** The drawing: a SheetViewer, a DrawingReview, a MassingModel. */
  children: React.ReactNode
}
/** A drawing in the middle, the project on one side and the agents' help on the other. The sides fold away when there is no room. */
export function StudioDesk({ project, agent, state = "idle", files, fileId, onFileChange, defaultOpen, panels, panel, onPanelChange, runs, toolbar, landmark = true, className, children, ...props }: StudioDeskProps) {
  const [own, setOwn] = React.useState(panels[0]?.value)
  const [menu, setMenu] = React.useState(false)
  const Main = landmark ? "main" : "div"
  const branches = React.useMemo(() => { const out = new Set<string>(); const walk = (ns: TreeNode[]) => ns.forEach((n) => n.children && (out.add(n.id), walk(n.children))); walk(files); return out }, [files])
  const tree = <Tree label="Project files" nodes={files} defaultOpen={defaultOpen} value={fileId} onValueChange={(id) => !branches.has(id) && (onFileChange(id), setMenu(false))} className="p-2" />
  const side = (key: string) => (
    <Tabs key={key} value={panel ?? own} onValueChange={(v) => (setOwn(v), onPanelChange?.(v))} className="min-h-0 flex-1 gap-0">
      <TabsList aria-label="Help with this drawing" className="shrink-0 px-2 pt-1">{panels.map((p) => <TabsTrigger key={p.value} value={p.value} className="px-2.5">{p.label}{p.count ? <Badge className="px-1.5 py-0">{p.count}</Badge> : null}</TabsTrigger>)}</TabsList>
      {panels.map((p) => <TabsContent key={p.value} value={p.value} className="flex min-h-0 flex-col overflow-y-auto focus-visible:-outline-offset-2">{p.content}</TabsContent>)}
    </Tabs>
  )
  return (
    <AgentScope agent={agent} state={state} data-slot="studio-desk" className={cn("@container h-full min-h-0 overflow-hidden bg-background text-foreground", className)} {...props}>
      <div className="flex h-full min-h-0 flex-col">
        <header className="flex min-h-13 flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-border px-3 py-1.5">
          <Sheet open={menu} onOpenChange={setMenu}>
            <SheetTrigger asChild><Button variant="ghost" size="icon-sm" aria-label="Open project files" className="@4xl:hidden"><PanelLeft className="rtl:-scale-x-100" /></Button></SheetTrigger>
            <SheetContent side="start" title="Project files" className="gap-2 px-1 [&>div:first-child]:px-4">{tree}</SheetContent>
          </Sheet>
          <div className="min-w-0 truncate font-heading text-base font-semibold @4xl:ps-2">{project}</div>
          <div className="ms-auto flex max-w-full min-w-0 items-center gap-2">
            {runs && <BackgroundRuns {...runs} />}
            {toolbar}
            <Sheet>
              <SheetTrigger asChild><Button variant="outline" size="icon-sm" aria-label="Open help with this drawing" className="@6xl:hidden"><PanelRight className="rtl:-scale-x-100" /></Button></SheetTrigger>
              <SheetContent side="end" title="Help with this drawing" className="w-[min(30rem,94vw)] gap-2 px-0 pb-0 [&>div:first-child]:px-4">{side("sheet")}</SheetContent>
            </Sheet>
          </div>
        </header>
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] @4xl:grid-cols-[13rem_minmax(0,1fr)] @6xl:grid-cols-[13rem_minmax(0,1fr)_25rem]">
          <aside aria-label="Project" className="min-h-0 overflow-y-auto border-e border-border bg-muted @max-4xl:hidden">{tree}</aside>
          <Main className="flex min-h-0 min-w-0 flex-col">{children}</Main>
          <aside aria-label="Help with this drawing" className="flex min-h-0 flex-col border-s border-border @max-6xl:hidden">{side("column")}</aside>
        </div>
      </div>
    </AgentScope>
  )
}
