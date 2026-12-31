import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AgentBuilder } from "@/components/troupe/agent-builder"
import { AgentChat } from "@/components/troupe/agent-chat"
import { ApprovalInbox } from "@/components/troupe/approval-inbox"
import { CodingWorkbench } from "@/components/troupe/coding-workbench"
import { MissionControl } from "@/components/troupe/mission-control"
import { FleetSummary } from "@/components/troupe/fleet-summary"
import { PortalScope } from "@/components/troupe/portal-scope"
import { SupportWidget } from "@/components/troupe/support-widget"
import { VoiceCall } from "@/components/troupe/voice-call"
import type { AgentState } from "@/lib/troupe/agent"
import { fleet, inbox, nadia, omar, patch, permissions, pixel, toolCopy, vera } from "./cast"
import { AgentOperations } from "@/components/troupe/agent-operations"
import { CodeCheck } from "@/components/troupe/code-check"
import { DrawingCompare } from "@/components/troupe/drawing-compare"
import { IssueList } from "@/components/troupe/issue-list"
import { MassingModel } from "@/components/troupe/massing-model"
import { RunReview } from "@/components/troupe/run-review"
import { Schedule } from "@/components/troupe/schedule"
import { SheetViewer } from "@/components/troupe/sheet-viewer"
import { StudioDesk } from "@/components/troupe/studio-desk"
import { court, PlanDrawing, towers } from "./project"
import { checks, costs, files, issues, records, results, runs, schedule, trace } from "./studio-data"
import { useDemoRun } from "./demo"
import { WorkspaceDemo } from "./workspace-demo"

const meta: Meta = { title: "Blocks" }
export default meta
type S = StoryObj

/** Everything together. Send a message or answer Nadia's request to play the whole run. */
export const Workspace: S = { parameters: { layout: "fullscreen" }, render: () => <div className="h-dvh"><WorkspaceDemo /></div> }
export const Chat: S = {
  parameters: { layout: "fullscreen" },
  render: function C() {
    const { messages, status, onSend, onStop, onApproval } = useDemoRun(true)
    return <div className="flex h-dvh"><AgentChat agent={nadia} messages={messages} status={status} onSend={onSend} onStop={onStop} onApproval={onApproval} tools={toolCopy} greeting="What should Nadia study?" suggestions={["Test massing under the new height limit", "Compare daylight in the three best options"]} /></div>
  },
}
export const Fleet: S = { render: () => <MissionControl fleet={fleet} onOpen={() => {}} title="Harbour Library" actions={<FleetSummary fleet={fleet} />} className="mx-auto max-w-5xl" /> }
export const Inbox: S = { render: function I() { const [items, set] = React.useState(inbox); return <ApprovalInbox className="mx-auto max-w-xl" items={items} onDecide={(id, decision) => set(items.map((i) => (i.id === id ? { ...i, decision } : i)))} /> } }
export const Builder: S = { render: () => <AgentBuilder className="mx-auto max-w-3xl" onSave={() => {}} defaultValue={{ ...nadia, instructions: "Test massing options against the brief and the height rule. Compare at least five. Say so when an option misses the floor area.", autonomy: "ask-changes", tools: permissions }} /> }
export const Voice: S = {
  parameters: { layout: "fullscreen" },
  render: function V() {
    const [levels, setLevels] = React.useState<number[]>([])
    const [muted, setMuted] = React.useState(false)
    const [captions, setCaptions] = React.useState(true)
    const [state, setState] = React.useState<AgentState>("speaking")
    // Sample loudness. In a real call, read it from an AnalyserNode.
    React.useEffect(() => {
      let n = 0
      const t = setInterval(() => (n++, setLevels((l) => [...l.slice(-31), Math.abs(Math.sin(n / 2.3) * Math.sin(n / 7)) * 0.9 + 0.05])), 110)
      return () => clearInterval(t)
    }, [])
    return <div className="flex h-dvh"><VoiceCall agent={omar} state={state} levels={levels} elapsed="2:14" caption={{ who: "Omar", text: "The structure works at 14.6 metres. I'll send you the new sections today." }} controls={{ muted, onMutedChange: (m) => (setMuted(m), setState(m ? "speaking" : "listening")), captions, onCaptionsChange: setCaptions, onEnd: () => {} }} /></div>
  },
}
export const Coding: S = {
  render: function C() {
    const [changes, set] = React.useState<{ file: string; patch: string; decision?: "kept" | "undone" }[]>([{ file: "model/rules/height.ts", patch }, { file: "model/city.ts", patch: "@@ new file @@\n+export async function cityRule(id: string) {\n+  const res = await fetch(`/api/rules/${id}`)\n+  return res.ok ? (await res.json()).metres : 0\n+}" }])
    return <CodingWorkbench agent={pixel} state="done" files={[{ name: "model", children: [{ name: "rules", children: [{ name: "height.ts", change: "changed" }] }, { name: "city.ts", change: "added" }] }]} changes={changes} runs={[{ command: "npm test", output: "✓ height follows the city rule\n✓ too tall is reported in metres\n\n2 passed in 1.4 s", exitCode: 0 }]} onDecide={(file, decision) => set((c) => c.map((x) => (x.file === file ? { ...x, decision } : x)))} />
  },
}
/** Sits in the corner of any page, and always offers a way to a person. */
export const Support: S = {
  parameters: { layout: "fullscreen" },
  render: function W() {
    const { messages, status, state, onSend, onStop, onApproval } = useDemoRun(true)
    return <PortalScope className="min-h-dvh bg-muted p-8"><h1 className="font-heading text-3xl font-semibold">Halden Architects</h1><p className="mt-2 max-w-md text-quiet">Libraries, schools and quiet houses.</p><SupportWidget defaultOpen agent={omar} state={state} messages={messages} status={status} onSend={onSend} onStop={onStop} onApproval={onApproval} tools={toolCopy} greeting="How can Omar help?" suggestions={["When is the next site visit?", "Send me the latest plans"]} footer={<>Prefer a person? <a className="font-medium text-foreground underline" href="mailto:hello@halden.example">hello@halden.example</a></>} /></PortalScope>
  },
}

/** A drawing in the middle, the project on one side and help on the other. */
export const Desk: S = {
  parameters: { layout: "fullscreen" },
  render: function D() {
    const [file, setFile] = React.useState("A-101")
    const demo = useDemoRun()
    const [list, setList] = React.useState(checks)
    const [open, setOpen] = React.useState(issues)
    return (
      <div className="h-dvh">
        <StudioDesk
          project="Harbour Library" agent={nadia} state={demo.state} files={files} defaultOpen={["plans", "models"]} fileId={file} onFileChange={setFile} runs={{ runs, onOpen: () => {} }}
          panels={[
            { value: "talk", label: "Nadia", content: <AgentChat agent={nadia} messages={demo.messages} status={demo.status} onSend={demo.onSend} onStop={demo.onStop} onApproval={demo.onApproval} tools={toolCopy} /> },
            { value: "checks", label: "Code", count: list.filter((c) => (c.settled?.outcome ?? c.outcome) !== "meets").length, content: <div className="p-4"><CodeCheck title="Ground floor" basis="City building code 2024" checks={list} onShow={() => setFile("A-101")} onSettle={(id, outcome) => setList(list.map((c) => (c.id === id ? { ...c, settled: { by: "you", outcome } } : c)))} /></div> },
            { value: "issues", label: "Issues", count: open.filter((i) => i.topic_status !== "Closed").length, content: <div className="p-4"><IssueList issues={open} today={new Date("2026-12-29T12:00:00")} onChange={(guid, change) => setOpen(open.map((i) => (i.guid === guid ? { ...i, ...change } : i)))} /></div> },
          ]}
        >
          {file.startsWith("M-") ? <div className="dark grid min-h-0 flex-1 place-items-center bg-background p-6"><MassingModel massing={file === "M-1" ? court : towers} label={file === "M-1" ? "Courtyard model" : "Towers model"} className="w-full max-w-2xl" /></div>
          : <SheetViewer key={file} label={file} className="flex-1 border-0"><div className="bg-white p-6 text-[#0e0e0d]"><PlanDrawing fixed={file !== "A-101"} /></div></SheetViewer>}
        </StudioDesk>
      </div>
    )
  },
}
/** What to look at when an agent has finished. */
export const Finished: S = {
  render: function F() {
    const [list, set] = React.useState(results)
    const [decided, decide] = React.useState<string | null>(null)
    return <RunReview className="mx-auto max-w-4xl" agent={vera} task="Answer the three remarks on the ground floor" summary="All three are drawn. The mail to fire safety did not go out." results={list} trace={trace} facts={["$0.61"]} why={{ title: "I moved the store wall, not the stair", confidence: { level: "sure" }, because: [{ from: "rule", text: "Stairs for more than 220 people need 1.4 m." }, { from: "you", text: "The stair must stay on the grid." }] }} output={{ label: "Changes", content: <DrawingCompare sheet="A-101 Ground floor" before={{ label: "revision C", drawing: <PlanDrawing /> }} after={{ label: "revision D", drawing: <PlanDrawing fixed /> }} changes={[{ id: "1", title: "Stair 2 is 1.4 m wide instead of 1.1 m" }, { id: "2", title: "The main door opens outwards" }]} /> }} onRetryFailed={(ids) => set(list.map((r) => (ids.includes(r.id) ? { ...r, outcome: "done", title: "Fire safety: 4 sections sent", detail: undefined } : r)))} decided={decided} onAccept={() => decide("You accepted this work.")} onUndo={() => decide("Taken back. The sheets are as they were.")} />
  },
}
export const Operations: S = {
  render: function O() {
    const [period, setPeriod] = React.useState("week")
    const [plan, setPlan] = React.useState(schedule)
    const some = period === "week" ? records : records.filter((r) => r.started.startsWith("2026-12-29"))
    const spent = some.reduce((s, r) => s + (r.cost ?? 0), 0)
    return <AgentOperations className="mx-auto max-w-5xl" title="Harbour Library, agents" period={period} onPeriodChange={setPeriod} periods={[{ value: "day", label: "Today" }, { value: "week", label: "Last 7 days" }]} runs={some} onOpen={() => {}} metrics={[{ label: "Cost", value: `$${spent.toFixed(2)}` }, { label: "Runs", value: String(some.length) }, { label: "Finished", value: `${some.filter((r) => r.state === "done").length} of ${some.length}` }, { label: "Need a person", value: String(some.filter((r) => r.state === "waiting" || r.state === "error").length) }]} trend={{ label: "Cost per day, last two weeks", points: costs, format: (n) => `$${n.toFixed(2)}`, limit: { value: 2.5, label: "Daily limit" } }}><div className="grid gap-3"><h3 className="text-sm font-medium">Scheduled</h3><Schedule runs={plan} onToggle={(id, on) => setPlan(plan.map((r) => (r.id === id ? { ...r, on } : r)))} /></div></AgentOperations>
  },
}
