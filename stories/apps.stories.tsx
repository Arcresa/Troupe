import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ChartNoAxesColumn, CircleCheck, Coins, Gauge as GaugeIcon, Inbox, Library, ListTree, Settings2 } from "lucide-react"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentStudio } from "@/components/troupe/agent-studio"
import { AppShell } from "@/components/troupe/app-shell"
import { ApprovalDesk } from "@/components/troupe/approval-desk"
import { Avatar } from "@/components/troupe/avatar"
import { ControlRoom } from "@/components/troupe/control-room"
import { DataDesk } from "@/components/troupe/data-desk"
import { DotWall } from "@/components/troupe/dot-wall"
import { FlowStudio } from "@/components/troupe/flow-studio"
import { IncidentRoom } from "@/components/troupe/incident-room"
import { InsightDashboard } from "@/components/troupe/insight-dashboard"
import { KnowledgeLibrary } from "@/components/troupe/knowledge-library"
import { Label } from "@/components/troupe/label"
import { NumberField } from "@/components/troupe/number-field"
import { ResearchDesk } from "@/components/troupe/research-desk"
import { RunInspector } from "@/components/troupe/run-inspector"
import { SharedInbox } from "@/components/troupe/shared-inbox"
import { SpendDashboard } from "@/components/troupe/spend-dashboard"
import { Switch } from "@/components/troupe/switch"
import { Textarea } from "@/components/troupe/textarea"
import { nadia, omar, sources, suki, vera } from "./cast"
import { apology, controlled, dataAnswers, dearest, decisions, events, findIn, findings, flowEdges, flowNodes, flowRuns, flowSteps, found, hours, inspected, kpis, letters, library, log, models, nextQuestions, outcomes, perDay, ranking, reply, reportText, roomColumns, roomSheet, setup, spending, stops, talks, uses, visitor, work } from "./apps-data"

/** Whole applications for running agents: watch them, set them up, answer them, count them, and find out what went wrong. */
const meta: Meta = { title: "Applications", parameters: { layout: "fullscreen" } }
export default meta
type S = StoryObj
const nothing = () => {}

function Control() {
  const [agents, set] = React.useState(controlled)
  const [at, open] = React.useState("nadia")
  const [said, say] = React.useState(log)
  const change = (id: string, part: object) => set(agents.map((a) => (a.agent.id === id ? { ...a, ...part } : a)))
  const note = (name: string, text: string) => say([{ id: `${said.length}-${text}`, time: "14:25", name, text }, ...said].slice(0, 6))
  const name = (id: string) => agents.find((a) => a.agent.id === id)!.agent.name
  return <ControlRoom agents={agents} value={at} onValueChange={open} onPauseChange={(id, paused) => (change(id, { paused }), note(name(id), paused ? "was paused by you" : "goes on"))} onStop={(id) => (change(id, { state: "idle", activity: "Stopped by you", progress: undefined }), note(name(id), "was stopped by you"))} onStopAll={() => (set(agents.map((a) => ({ ...a, paused: true }))), note("Everyone", "was stopped by you"))} onSteer={(id, text) => note(name(id), `heard: “${text}”`)} onAutonomyChange={(id, autonomy) => change(id, { autonomy })} log={said} />
}
function Numbers() {
  const [period, set] = React.useState("14")
  return <InsightDashboard title="Two weeks of work" reader={suki} findings={findings} onFinding={nothing} metrics={kpis} work={work} hours={hours} outcomes={outcomes} stops={stops} ranking={ranking} periods={[{ value: "14", label: "2 weeks" }, { value: "90", label: "3 months" }]} period={period} onPeriodChange={set} />
}
function Money() {
  const [agents, set] = React.useState<React.ComponentProps<typeof SpendDashboard>["agents"]>(spending)
  return <SpendDashboard title="December" limit={300} agents={agents} onLimitChange={(id, limit) => set(agents.map((a) => (a.agent.id === id ? { ...a, limit } : a)))} forecast="About $234 by the end of the month" days={perDay} uses={uses} runs={dearest} />
}
function Decide() {
  const [open, set] = React.useState(decisions)
  const [at, go] = React.useState("d1")
  return <ApprovalDesk items={open} total={7} value={at} onValueChange={go} onDecide={(id) => set(open.filter((d) => d.id !== id))} />
}
function Runs() {
  const [at, go] = React.useState("r1")
  return <RunInspector runs={inspected} value={at} onValueChange={go} onAgain={nothing} onFork={nothing} format={(n) => `${n} s`} />
}
function Knowledge() {
  const [all, set] = React.useState(library)
  return <KnowledgeLibrary intro="Nine sources. Try a question to see what an agent would find in them." sources={all} onUseChange={(id, on) => set(all.map((s) => (s.id === id ? { ...s, on } : s)))} onFiles={nothing} find={findIn} defaultQuestion="How wide is a stair?" />
}
function Talks() {
  const [at, go] = React.useState("t1")
  const [draft, write] = React.useState(reply)
  const [alone, set] = React.useState(false)
  const [said, say] = React.useState(letters)
  return <SharedInbox talks={talks} value={at} onValueChange={go} customer={visitor} messages={said} agent={omar} draft={draft} onDraftChange={write} sure={{ level: "sure", check: "The site calendar, read a minute ago" }} sources={sources.slice(2)} onSend={(text) => (say([...said, { id: `m${said.length + 1}`, from: "person", name: "You, with Omar", text, when: "Today, 14:25" }]), write(""))} alone={alone} onAloneChange={set} />
}
function Setup() {
  const [v, set] = React.useState(setup)
  const [changes, mark] = React.useState(["Uses the 2026 edition", "Asks when sources disagree"])
  const [said, say] = React.useState<React.ComponentProps<typeof AgentStudio>["trial"]["messages"]>([{ id: "1", role: "user", parts: [{ type: "text", text: "Is stair 2 wide enough for 180 people?" }] }, { id: "2", role: "assistant", parts: [{ type: "text", text: "No. Section 7.3 of the 2026 edition asks for 1.20 m, and it is drawn 1.10 m wide. Ten centimetres are missing." }] }])
  return <AgentStudio agent={vera} value={v} onValueChange={set} models={models} version="Version 3" changes={changes} onRelease={() => mark([])} onDiscard={() => (set(setup), mark([]))} trial={{ messages: said, status: "ready", onSend: ({ text }) => say([...said, { id: `${said.length + 1}`, role: "user", parts: [{ type: "text", text }] }, { id: `${said.length + 2}`, role: "assistant", parts: [{ type: "text", text: "I would look in section 7 first, and tell you which edition I used." }] }]) }} />
}

const PLACES = [
  { title: "Today", places: [{ id: "control", label: "Control room", icon: <GaugeIcon />, badge: "2" }, { id: "decide", label: "Waiting for you", icon: <CircleCheck />, badge: "4" }, { id: "talks", label: "Inbox", icon: <Inbox />, badge: "3" }] },
  { title: "Looking back", places: [{ id: "numbers", label: "Numbers", icon: <ChartNoAxesColumn /> }, { id: "money", label: "Money", icon: <Coins /> }, { id: "runs", label: "Runs", icon: <ListTree /> }] },
  { title: "Set up", places: [{ id: "vera", label: "Vera", icon: <Settings2 /> }, { id: "knowledge", label: "Knowledge", icon: <Library /> }] },
]
const PAGE: Record<string, React.ReactNode> = { control: <Control />, decide: <Decide />, talks: <Talks />, numbers: <Numbers />, money: <Money />, runs: <Runs />, vera: <Setup />, knowledge: <Knowledge /> }
export const Whole: S = { name: "A whole application", render: function R() {
  const [at, go] = React.useState("control")
  return <div className="h-dvh min-h-[34rem]"><AppShell label="Studio" brand={<span className="flex items-center gap-2.5"><AgentAvatar agent={nadia} size={28} decorative /><span className="font-heading text-lg font-semibold">Halden</span></span>} groups={PLACES} value={at} onValueChange={go} footer={<div className="flex items-center gap-2.5 text-sm"><Avatar name="Mara Lind" size={32} decorative /><span className="font-medium">Mara Lind</span></div>}>{PAGE[at]}</AppShell></div>
} }
export const ControlPage: S = { name: "Control room", render: () => <Control /> }
export const NumbersPage: S = { name: "Insight dashboard", render: () => <Numbers /> }
export const MoneyPage: S = { name: "Spend dashboard", render: () => <Money /> }
export const DecidePage: S = { name: "Approval desk", render: () => <Decide /> }
export const RunsPage: S = { name: "Run inspector", render: () => <Runs /> }
export const SetupPage: S = { name: "Agent studio", render: () => <Setup /> }
export const TalksPage: S = { name: "Shared inbox", render: () => <Talks /> }
export const KnowledgePage: S = { name: "Knowledge library", render: () => <Knowledge /> }
export const FlowPage: S = { name: "Flow studio", render: function R() {
  const [name, rename] = React.useState("When a sheet is saved")
  const [live, set] = React.useState(true)
  const [nodes, move] = React.useState(flowNodes)
  const [at, open] = React.useState<string | null>("check")
  const [cost, limit] = React.useState<number | null>(0.5)
  return (
    <FlowStudio title={name} onTitleChange={rename} live={live} onLiveChange={set} nodes={nodes} edges={flowEdges} value={at} onValueChange={open} onNodeMove={(id, x, y) => move(nodes.map((n) => (n.id === id ? { ...n, x, y } : n)))} steps={flowSteps} runs={flowRuns} onRun={nothing}
      onAdd={(id) => { const s = flowSteps.flatMap((g) => g.items).find((x) => x.id === id)!; const key = `${id}-${nodes.length}`; move([...nodes, { id: key, title: s.label, x: 280 + (nodes.length % 3) * 40, y: 300 + (nodes.length % 3) * 24, media: s.icon }]); open(key) }}
    >
      <div className="grid gap-4"><div className="grid gap-1.5"><Label htmlFor="flow-t">What it is told</Label><Textarea id="flow-t" rows={4} defaultValue="Check the saved sheet against the 2026 code. Name the section and how much is missing." /></div><div className="grid gap-1.5"><span className="text-sm font-medium">Costs at most</span><NumberField label="Costs at most" value={cost} onValueChange={limit} min={0} step={0.1} unit="$" /></div><Label className="flex items-center justify-between gap-3 font-normal">Try once more if it fails<Switch defaultChecked /></Label></div>
    </FlowStudio>
  )
} }
export const ResearchPage: S = { name: "Research desk", render: function R() {
  const [asked, set] = React.useState<string | null>(null)
  return <ResearchDesk question="Can the quay of 1911 carry the new library?" agent={nadia} state={asked ? "thinking" : "done"} activity={asked ? `Looking into “${asked}”` : "Read five sources in 4 minutes"} sources={found} report={reportText} answer="Yes, once two soft piles at the east end are replaced. That takes three weeks and about €38,000." sure={{ level: "likely", check: "Nobody has looked at the piles under the crane yet" }} next={nextQuestions} onAsk={({ text }) => set(text)} />
} }
export const DataPage: S = { name: "Data desk", render: function R() {
  const [pinned, set] = React.useState(["a1"])
  const [answers, add] = React.useState(dataAnswers)
  return <DataDesk agent={vera} sheet={roomSheet} columns={roomColumns} answers={answers} pinned={pinned} onPinnedChange={set} suggestions={["Which floor is fullest?", "What is missing from the brief?"]} onAsk={({ text }) => add([...answers, { id: `a${answers.length + 1}`, question: text, answer: <p>The ground floor holds 2,301 m², more than half of everything.</p> }])} />
} }
export const IncidentPage: S = { name: "Incident room", render: function R() {
  const [done, set] = React.useState(["stop"])
  const [note, write] = React.useState(apology)
  const steps = [{ id: "stop", title: "Stop Omar", done: done.includes("stop") }, { id: "back", title: "Call the letters back", note: "9 of 14 are back. The rest were already opened.", action: "Call back the other 5", done: done.includes("back") }, { id: "list", title: "Put the October list away", note: "So that nobody can take it again.", action: "Put it away", done: done.includes("list") }, { id: "tell", title: "Write to those who got one", note: "The letter is below.", action: "I have sent it", done: done.includes("tell") }]
  const left = steps.filter((s) => !s.done).length
  return <IncidentRoom title="14 letters went to the wrong people" agent={omar} standing="Stopped at 14:06, two minutes after it began." over={!left} facts={[{ label: "Sent", value: "14 of 60" }, { label: "Opened", value: "5" }, { label: "Private details in them", value: "None" }, { label: "Lasted", value: "2 min" }]} events={events} steps={steps} onStep={(id) => set([...done, id])} cause={<p>Two lists had almost the same name, and Omar may send to up to 100 people without asking. From now on he asks for more than ten.</p>} note={note} onNoteChange={write} onSend={() => set([...done, "tell"])} to="14 people" onResume={nothing} blocked={left ? `${left} ${left === 1 ? "thing is" : "things are"} still open above.` : undefined} />
} }
export const Wall: S = { name: "Where a budget went", render: function R() {
  const [at, look] = React.useState<string | null>(null)
  const parts = spending.map((s) => ({ id: s.agent.id, label: s.agent.name, value: s.spent, tone: { nadia: "signal", bruno: "ochre", pixel: "verdigris", omar: "cobalt", vera: "iris" }[s.agent.id] }))
  return <div className="mx-auto grid w-full max-w-3xl gap-5 p-6"><div className="flex items-baseline justify-between gap-4"><h3 className="font-heading text-3xl font-semibold">$216.70</h3><p className="text-sm text-quiet">of $300, one dot for a dollar</p></div><DotWall label="Spent in December" total={300} parts={parts} value={at} format={(n) => `$${n.toFixed(2)}`} /><ul role="list" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">{spending.map((s) => <li key={s.agent.id} onPointerEnter={() => look(s.agent.id)} onPointerLeave={() => look(null)} className="flex items-center gap-2"><AgentAvatar agent={s.agent} size={24} decorative />{s.agent.name}<span className="text-quiet tabular-nums">${s.spent.toFixed(2)}</span></li>)}</ul></div>
} }
