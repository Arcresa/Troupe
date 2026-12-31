import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ActivityLog } from "@/components/troupe/activity-log"
import { AgentDirectory } from "@/components/troupe/agent-directory"
import { AgentEvaluation } from "@/components/troupe/agent-evaluation"
import { AgentMemory } from "@/components/troupe/agent-memory"
import { AgentProfile } from "@/components/troupe/agent-profile"
import { Button } from "@/components/troupe/button"
import { ClientPresentation } from "@/components/troupe/client-presentation"
import { Connections } from "@/components/troupe/connections"
import { CritRoom } from "@/components/troupe/crit-room"
import { MorningReport } from "@/components/troupe/morning-report"
import { Onboarding } from "@/components/troupe/onboarding"
import { PlanPicker } from "@/components/troupe/plan-picker"
import { ProjectHome } from "@/components/troupe/project-home"
import { SettingsPage } from "@/components/troupe/settings-page"
import { SignIn } from "@/components/troupe/sign-in"
import { SiteWalk } from "@/components/troupe/site-walk"
import { ToolPermissions } from "@/components/troupe/tool-permissions"
import { UsageMeter } from "@/components/troupe/usage-meter"
import { activity, bruno, cast, inbox, nadia, permissions, vera } from "./cast"
import { connections, memory, results } from "./studio-data"
import { agentVersions, answerFor, boards, cases, days, directory, evals, house, jobs, night, phases, plans, seats, siteNotes, TODAY, usage } from "./life-data"
import { court, PlanDrawing } from "./project"

const meta = { title: "Pages", parameters: { layout: "fullscreen" } } satisfies Meta
export default meta
type S = StoryObj

export const Project: S = { name: "Project home", render: function R() { const [at, set] = React.useState<string | null>(null); return <ProjectHome name="Harbour Library" place="On the quay, for the City of Halden" massing={court} facts={[{ label: "Floor area", value: "6,240 m²" }, { label: "Height", value: "14.6 m" }, { label: "Rooms with daylight", value: "78%" }]} needs={[{ id: "a", agent: nadia, state: "waiting", title: "Send the new scheme to 3 consultants?", action: "Look at it" }, { id: "b", agent: bruno, state: "waiting", title: "Pay the planning fee to the city?", action: "See the bill" }]} onOpen={() => {}} studio={{ ...house, value: at, onValueChange: set }} phases={phases} today={TODAY} /> } }
export const Directory: S = { name: "Agent directory", render: function R() { const [list, set] = React.useState(directory); return <AgentDirectory intro="Bring one in for a day or for good. You decide what it may touch." agents={list} onAdd={(id) => set(list.map((a) => (a.agent.id === id ? { ...a, added: true } : a)))} onOpen={() => {}} onCreate={() => {}} /> } }
export const Profile: S = { name: "Agent profile", render: function R() { const [know, setKnow] = React.useState(memory); const [tools, setTools] = React.useState(permissions); const [asked, ask] = React.useState(false); return <AgentProfile agent={nadia} state={asked ? "thinking" : "idle"} about="I try shapes until one of them keeps the whole brief. I show you the ones that failed as well, and why." facts={[{ label: "Tasks finished", value: "214" }, { label: "Your yes at the first try", value: "81%" }, { label: "Usual time", value: "6 min" }, { label: "Cost of a task", value: "$0.31" }]} days={days} today={TODAY} onAsk={() => ask(true)} actions={<Button size="sm" variant="outline">Pause</Button>} sections={[{ value: "work", label: "Work", content: <ActivityLog entries={activity.map((a) => ({ ...a, agent: nadia }))} /> }, { value: "knows", label: "What it knows", content: <AgentMemory items={know} onItemsChange={setKnow} /> }, { value: "may", label: "What it may do", content: <ToolPermissions tools={tools} onChange={(id, permission) => setTools(tools.map((t) => (t.id === id ? { ...t, permission } : t)))} /> }]} /> } }
export const Evaluation: S = { name: "Agent evaluation", render: function R() { const [v, use] = React.useState("3"); return <AgentEvaluation agent={vera} title="Is the new Vera better?" intro="Eight questions about the building code, put to three versions." cases={cases} versions={agentVersions} results={evals} answerFor={answerFor} inUse={v} onUse={use} /> } }
export const Crit: S = { name: "Crit room", render: () => <CritRoom title="Courtyard, ground floor" seats={seats} onAsk={() => {}}><PlanDrawing /></CritRoom> }
export const Morning: S = { name: "Morning report", render: () => <MorningReport name="Lena" summary="Six agents worked for 20 hours. The scheme fits under 15 metres, and three letters are ready to go." night={{ label: "The night of 28 December", agents: cast, runs: night }} questions={inbox.map(({ waiting: _, ...q }) => q)} onDecide={() => {}} results={results} /> }
export const Client: S = { name: "Client presentation", render: function R() { const [yes, say] = React.useState(false); return <div className="min-h-dvh"><ClientPresentation title="Harbour Library, second stage" agent={nadia} boards={boards} ask={{ question: "May we go on with the courtyard?", yes: "Yes, go on", agreed: yes }} onAgree={() => say(true)} /></div> } }
export const Walk: S = { name: "Site walk, on a phone", render: function R() {
  const [on, set] = React.useState(true)
  const [levels, setLevels] = React.useState<number[]>(() => Array.from({ length: 32 }, (_, i) => 0.3 + 0.5 * Math.abs(Math.sin(i / 2.3))))
  React.useEffect(() => { if (!on || matchMedia("(prefers-reduced-motion: reduce)").matches) return; const t = setInterval(() => setLevels((l) => [...l.slice(1), 0.15 + Math.random() * 0.8]), 110); return () => clearInterval(t) }, [on])
  return <div className="min-h-dvh bg-muted"><SiteWalk agent={vera} title="Quay, building A" plan={<PlanDrawing />} notes={siteNotes} recording={on} onRecordingChange={set} levels={levels} hearing="…and the handrail on stair two is loose" onPhoto={() => {}} /></div>
} }
export const FirstAgent: S = { name: "Make your first agent", render: () => <div className="min-h-dvh"><Onboarding jobs={jobs} onFinish={() => {}} onSkip={() => {}} className="min-h-[inherit]" /></div> }
export const Door: S = { name: "Sign in", render: () => <div className="min-h-dvh"><SignIn brand="Halden" className="min-h-[inherit]" onSubmit={() => new Promise((ok) => setTimeout(() => ok(undefined), 900))} others={<Button variant="outline" size="lg">Go on with your company's account</Button>} footer="New here? Ask the person who runs your studio." /></div> }
export const Settings: S = { name: "Studio settings", render: function R() { const [tools, setTools] = React.useState(permissions); const [plan, choose] = React.useState("solo"); return <SettingsPage title="Studio" sections={[{ id: "money", title: "Budget", note: "Agents stop when it is used up. Nothing is ever spent beyond it.", content: <UsageMeter label="December" limit={300} parts={usage} format={(n) => `$${n.toFixed(2)}`} expected={234} resets="Starts again on 1 January" className="max-w-xl" /> }, { id: "may", title: "What agents may do", note: "This holds for every agent. You can be stricter with one of them on its own page.", content: <ToolPermissions tools={tools} onChange={(id, permission) => setTools(tools.map((t) => (t.id === id ? { ...t, permission } : t)))} /> }, { id: "links", title: "Connections", note: "Where agents read, and where they may write.", content: <Connections items={connections} onConnect={() => {}} onDisconnect={() => {}} /> }, { id: "plan", title: "Plan", content: <PlanPicker label="What it costs" plans={plans} current={plan} onChoose={choose} /> }]} /> } }
