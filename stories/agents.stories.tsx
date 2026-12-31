import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AgentMemory } from "@/components/troupe/agent-memory"
import { AgentScope } from "@/components/troupe/agent-scope"
import { type AttachmentFile, Attachments } from "@/components/troupe/attachments"
import { DropZone } from "@/components/troupe/drop-zone"
import { BackgroundRuns } from "@/components/troupe/background-runs"
import { Button } from "@/components/troupe/button"
import { ChangePreview } from "@/components/troupe/change-preview"
import { Connections } from "@/components/troupe/connections"
import { Feedback } from "@/components/troupe/feedback"
import { HandOver } from "@/components/troupe/hand-over"
import { Queue } from "@/components/troupe/queue"
import { Confidence } from "@/components/troupe/confidence"
import { Rationale } from "@/components/troupe/rationale"
import { Results } from "@/components/troupe/results"
import { RunTrace } from "@/components/troupe/run-trace"
import { Schedule } from "@/components/troupe/schedule"
import { Surface } from "@/components/troupe/surface"
import { TestResults } from "@/components/troupe/test-results"
import { nadia } from "./cast"
import { connections, memory, planned, results, runs, schedule, surface, trace } from "./studio-data"

const meta: Meta = { title: "Agent parts", decorators: [(Story) => <AgentScope agent={nadia} className="max-w-2xl"><Story /></AgentScope>] }
export default meta
type S = StoryObj

/** Two of three worked. Only the third has to be tried again. */
export const PartialSuccess: S = { render: function P() { const [list, set] = React.useState(results); return <Results items={list} onRetryFailed={(ids) => { set(list.map((r) => (ids.includes(r.id) ? { ...r, outcome: "running", detail: undefined } : r))); setTimeout(() => set((l) => l.map((r) => (r.outcome === "running" ? { ...r, outcome: "done", title: "Fire safety: 4 sections sent" } : r))), 1800) }} /> } }
/** Old beside new, before anything happens. The permanent one has to be ticked by hand. */
export const BeforeItChanges: S = { render: function B() { const [did, say] = React.useState<string | null>(null); return did ? <div className="grid justify-items-start gap-3 text-sm"><p>{did}</p><Button size="sm" variant="outline" onClick={() => say(null)}>Show it again</Button></div> : <ChangePreview title="Change 4 sheets" changes={planned} onApply={(ids) => say(`${ids.length} changes made.`)} onDecline={() => say("Left to you.")} /> } }
/** Each reason says where it comes from, and a guess says that it is one. */
export const Why: S = { render: () => <Rationale defaultOpen title="I chose the courtyard option" confidence={{ level: "likely", check: "Depends on the soil report" }} because={[{ from: "you", text: "Daylight counts more than floor area." }, { from: "rule", text: "Nothing above 15 metres, rooftop plant included." }, { from: "source", text: "Nine massing tests from today." }, { from: "guess", text: "The client will accept a deeper plan if every room keeps a window." }]} instead={[{ option: "Terraces", reason: "150 m² short of the brief." }, { option: "Towers", reason: "Four in ten rooms without daylight." }]} /> }
export const HowSure: S = { render: () => <div className="grid gap-2"><Confidence level="sure" /><Confidence level="likely" check="Depends on the soil report" /><Confidence level="unsure" check="Measure it on site" /></div> }
/** The agent has reached its limit. What it knows goes along. */
export const PassToAPerson: S = { render: function H() { const [to, set] = React.useState<string | null>(null); return <HandOver title="This beam needs a licensed engineer" reason="I can show where the duct crosses it, but not whether it still carries the load." people={[{ value: "lena", name: "Lena Brandt", role: "structural engineer", reply: "Usually answers within two hours" }, { value: "tom", name: "Tom Reyes", role: "structural engineer", away: true }]} summary="Duct crosses beam B4 over the reading hall at its deepest point. Two ways out: move the duct one bay north, or lower the ceiling by 15 cm." handedTo={to} onHandOver={(v) => set(v)} onContinue={() => {}} /> } }
/** One quiet line while you do something else. Open it for the list. */
export const InTheBackground: S = { render: function B() { const [list, set] = React.useState(runs); return <div className="flex min-h-80 items-start justify-end"><BackgroundRuns runs={list} onOpen={() => {}} onStop={(id) => set(list.filter((r) => r.id !== id))} onDismiss={(id) => set(list.filter((r) => r.id !== id))} /></div> } }
export const WaitingMessages: S = { render: function Q() { const [list, set] = React.useState([{ id: "1", text: "Then compare the three best by cost" }, { id: "2", text: "Also check whether the lift overrun counts" }]); return <Queue items={list} onItemsChange={set} onSendNow={(id) => set(list.filter((i) => i.id !== id))} /> } }
export const Files: S = { render: function F() { const [list, set] = React.useState<AttachmentFile[]>([{ id: "1", name: "harbour-library-ground-floor-revision-D.pdf", size: 4_200_000, note: "14 sheets found" }, { id: "2", name: "survey.ifc", size: 88_000_000, progress: 46 }, { id: "3", name: "soil-report.docx", size: 900_000, error: "The upload stopped. Check your connection and try again." }]); return <div className="grid gap-3"><DropZone hint="PDF, DWG or IFC, up to 200 MB" accept=".pdf,.dwg,.ifc" maxSize={200e6} onFiles={(fs) => set([...list, ...fs.map((f) => ({ id: `${f.name}${f.lastModified}`, name: f.name, size: f.size }))])} /><Attachments files={list} onRemove={(id) => set(list.filter((f) => f.id !== id))} onRetry={(id) => set(list.map((f) => (f.id === id ? { ...f, error: undefined, progress: 12 } : f)))} /></div> } }
export const Tests: S = { render: () => <TestResults onOpen={() => {}} suites={[{ name: "rules/height.test.ts", tests: [{ name: "counts rooftop plant towards the height", status: "failed", ms: 12, error: "AssertionError: expected 14.6 to be 16.1\n    at checkHeight (rules/height.ts:9:11)\n    at Object.<anonymous> (rules/height.test.ts:22:5)\n    at run (node_modules/vitest/dist/index.js:310:14)" }, { name: "follows the city rule", status: "passed", ms: 4 }] }, { name: "model/city.test.ts", tests: [{ name: "reads the rule", status: "passed", ms: 21 }, { name: "falls back to the old rule", status: "skipped" }] }]} /> }
/** Dots mean that nobody was working: the run waited for a person. */
export const TimeSpent: S = { render: () => <RunTrace label="Rework the library under 15 metres" spans={trace} /> }
/** Everything can be read, corrected and forgotten. */
export const Remembered: S = { render: function M() { const [list, set] = React.useState(memory); return <AgentMemory items={list} onItemsChange={set} /> } }
export const ConnectedPrograms: S = { render: function C() { const [list, set] = React.useState(connections); const put = (id: string, status: "connected" | "off") => set(list.map((c) => (c.id === id ? { ...c, status, note: undefined } : c))); return <Connections items={list} onConnect={(id) => put(id, "connected")} onDisconnect={(id) => put(id, "off")} /> } }
export const Scheduled: S = { render: function C() { const [list, set] = React.useState(schedule); return <Schedule runs={list} onToggle={(id, on) => set(list.map((r) => (r.id === id ? { ...r, on } : r)))} onRunNow={() => {}} onEdit={() => {}} /> } }
export const WhatWentWrong: S = { render: function F() { const [sent, set] = React.useState<string | null>(null); return <Feedback sent={sent} onSend={() => set("Thank you. Nadia will look out for this from now on.")} onCancel={() => {}} /> } }
/** The agent sends data, never code. Your catalog decides what it can draw. */
export const DrawnByTheAgent: S = { render: function D() { const [got, set] = React.useState<string | null>(null); return <div className="grid gap-4"><Surface label="Before the next round" spec={surface} onAction={(a) => set(JSON.stringify(a, null, 2))} />{got && <pre className="overflow-x-auto bg-muted p-4 text-[13px]" tabIndex={0} role="group" aria-label="What your code receives">{got}</pre>}</div> } }
