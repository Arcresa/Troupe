"use client"

import * as React from "react"
import { AgentScope } from "@/components/troupe/agent-scope"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { Button } from "@/components/troupe/button"
import { Diff } from "@/components/troupe/diff"
import { type FileNode, FileTree } from "@/components/troupe/file-tree"
import { Terminal, type TerminalProps } from "@/components/troupe/terminal"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/troupe/tabs"
import { cn } from "@/lib/utils"

export interface FileChange { file: string; patch: string; decision?: "kept" | "undone" | null }
export interface CodingWorkbenchProps extends React.ComponentProps<"section"> {
  agent: Agent
  state?: AgentState
  files: FileNode[]
  changes: FileChange[]
  runs: TerminalProps[]
  onDecide: (file: string, decision: "kept" | "undone") => void
}

/** Review what a coding agent did: files on one side, changes and commands on the other. */
export function CodingWorkbench({ agent, state, files, changes, runs, onDecide, className, ...props }: CodingWorkbenchProps) {
  const [file, setFile] = React.useState(changes[0]?.file)
  const [tab, setTab] = React.useState("changes")
  const refs = React.useRef(new Map<string, HTMLElement>())
  const open = changes.filter((c) => !c.decision)
  return (
    <AgentScope agent={agent} state={state} asChild>
      <section aria-label={`${agent.name}'s changes`} data-slot="coding-workbench" className={cn("@container min-w-0", className)} {...props}>
        <div className="grid min-w-0 gap-4 @2xl:grid-cols-[14rem_minmax(0,1fr)]">
          <FileTree files={files} label="Changed files" selected={file} onSelect={(path) => {
            setFile(path)
            setTab("changes")
            requestAnimationFrame(() => refs.current.get(path)?.scrollIntoView({ block: "nearest" }))
          }} className="@2xl:border-e @2xl:border-border @2xl:pe-3" />
          <Tabs value={tab} onValueChange={setTab}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <TabsList className="flex-1"><TabsTrigger value="changes">Changes ({changes.length})</TabsTrigger><TabsTrigger value="runs">Commands ({runs.length})</TabsTrigger></TabsList>
              {open.length > 1 && <Button size="sm" variant="agent" onClick={() => open.forEach((c) => onDecide(c.file, "kept"))}>Keep all {open.length}</Button>}
            </div>
            <TabsContent value="changes" className="grid gap-3">
              {changes.map((c) => <div key={c.file} ref={(el) => void (el ? refs.current.set(c.file, el) : refs.current.delete(c.file))} className="min-w-0"><Diff {...c} onDecide={(d) => onDecide(c.file, d)} /></div>)}
            </TabsContent>
            <TabsContent value="runs" className="grid gap-3">{runs.map((r, i) => <Terminal key={i} {...r} />)}</TabsContent>
          </Tabs>
        </div>
      </section>
    </AgentScope>
  )
}
