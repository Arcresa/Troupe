"use client"

import * as React from "react"
import { Play, RotateCcw, Square } from "lucide-react"
import { Button } from "@/components/troupe/button"
import { CodeBlock } from "@/components/troupe/code-block"
import { StateMark } from "@/components/troupe/state-mark"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/troupe/tabs"
import { Terminal } from "@/components/troupe/terminal"
import { cn } from "@/lib/utils"

export interface SandboxProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** The file's name. */
  title: string
  code: string
  state: "ready" | "running" | "done" | "failed"
  /** What was run. */
  command: string
  output?: string
  exitCode?: number
  /** What it made: a chart, a picture, a page. */
  result?: React.ReactNode
  onRun?: () => void
  onStop?: () => void
}
const SAY = { ready: "Not run yet", running: "Running", done: "Finished", failed: "Failed" }
const MARK = { ready: "idle", running: "working", done: "done", failed: "error" } as const
/** Code an agent wrote, run apart from everything else, with what it printed and what it made. Turns to the result by itself when there is one. */
export function Sandbox({ title, code, state, command, output, exitCode, result, onRun, onStop, className, ...props }: SandboxProps) {
  const [tab, setTab] = React.useState("code")
  const before = React.useRef(state)
  React.useEffect(() => {
    if (before.current !== state) setTab(state === "running" || state === "failed" ? "output" : state === "done" ? (result ? "result" : "output") : "code")
    before.current = state
  }, [state, result])
  const Again = state === "ready" ? Play : RotateCcw
  return (
    <section aria-label={title} data-slot="sandbox" className={cn("min-w-0 rounded-xl border border-border bg-card p-4 text-card-foreground", className)} {...props}>
      <div className="flex min-w-0 flex-wrap items-center gap-3 pb-2">
        <h3 className="min-w-0 flex-1 truncate font-mono text-sm font-medium">{title}</h3>
        <span role="status" className="flex items-center gap-2 text-[13px] text-quiet"><StateMark state={MARK[state]} size={14} />{SAY[state]}</span>
        {state === "running" ? onStop && <Button size="sm" variant="outline" onClick={onStop}><Square className="fill-current" /> Stop</Button> : onRun && <Button size="sm" variant={state === "ready" ? "primary" : "outline"} onClick={onRun}><Again /> {state === "ready" ? "Run" : "Run again"}</Button>}
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList aria-label={`${title}, views`}><TabsTrigger value="code">Code</TabsTrigger><TabsTrigger value="output">Output</TabsTrigger>{result && <TabsTrigger value="result">Result</TabsTrigger>}</TabsList>
        <TabsContent value="code"><CodeBlock title={title} code={code} /></TabsContent>
        <TabsContent value="output">{state === "ready" ? <p className="py-6 text-center text-sm text-quiet">Nothing has been printed yet.</p> : <Terminal command={command} output={output} exitCode={state === "running" ? undefined : (exitCode ?? (state === "done" ? 0 : 1))} />}</TabsContent>
        {result && <TabsContent value="result">{result}</TabsContent>}
      </Tabs>
    </section>
  )
}
