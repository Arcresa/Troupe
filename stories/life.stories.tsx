import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ActivityGrid } from "@/components/troupe/activity-grid"
import { AgentCity, type AgentCityLetter } from "@/components/troupe/agent-city"
import { AgentHouse } from "@/components/troupe/agent-house"
import { AgentListing } from "@/components/troupe/agent-listing"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Button } from "@/components/troupe/button"
import { Checklist } from "@/components/troupe/checklist"
import { CommentThread } from "@/components/troupe/comment-thread"
import { EvalMatrix } from "@/components/troupe/eval-matrix"
import { Field } from "@/components/troupe/field"
import { FilterBar, type FilterValue } from "@/components/troupe/filter-bar"
import { MentionInput } from "@/components/troupe/mention-input"
import { NightShift } from "@/components/troupe/night-shift"
import { NotificationBell, Notifications } from "@/components/troupe/notifications"
import { OptionRadar } from "@/components/troupe/option-radar"
import { PhasePlan } from "@/components/troupe/phase-plan"
import { PlanPicker } from "@/components/troupe/plan-picker"
import { Presence, type PresentPerson } from "@/components/troupe/presence"
import { SectionCut } from "@/components/troupe/section-cut"
import { TagInput } from "@/components/troupe/tag-input"
import { TaskBoard } from "@/components/troupe/task-board"
import { Tour } from "@/components/troupe/tour"
import { UsageMeter } from "@/components/troupe/usage-meter"
import { VersionHistory } from "@/components/troupe/version-history"
import { bruno, cast, nadia, omar, pixel, suki, vera } from "./cast"
import { agentVersions, cases, columns, days, directory, evals, everyone, house, lena, measures, night, notifications, phases, plans, scores, tasks, thread, TODAY, usage, versions } from "./life-data"
import { court, PlanDrawing } from "./project"

const meta = { title: "Studio life" } satisfies Meta
export default meta
type S = StoryObj

export const House: S = { name: "The studio in section", render: function R() { const [at, set] = React.useState<string | null>("drawing"); return <AgentHouse {...house} value={at} onValueChange={set} className="max-w-4xl" /> } }
const troupe: AgentCityLetter[] = [
  { letter: "T", agent: nadia, activity: "Testing shapes" }, { letter: "R", agent: suki, activity: "Following the sun" }, { letter: "O", agent: vera, activity: "Checking the stairs" },
  { letter: "U", agent: pixel, activity: "Drawing 14 sheets" }, { letter: "P", agent: bruno, activity: "Counting the areas" }, { letter: "E", agent: omar, activity: "Building the vaults", ask: { title: "Build the last letter?", action: "Build the E" } },
]
export const City: S = { name: "A city that spells a word", parameters: { layout: "fullscreen" }, render: function R() {
  const [busy, set] = React.useState<string | null>(null)
  const [built, build] = React.useState(false)
  return <AgentCity label="A city at night whose buildings spell Troupe" letters={troupe.map(({ ask, ...l }) => ({ ...l, state: busy === l.agent.id ? "working" as const : "idle" as const, ...(!built && ask && { ask }) }))} value={busy} onPress={(id) => { set(id); if (id === omar.id) build(true) }} className="h-[560px] w-full" />
} }
export const CityShort: S = { name: "A short word", render: () => <AgentCity label="A city at night whose buildings spell Hi" letters={[{ letter: "H", agent: vera, state: "working", activity: "Reading the brief" }, { letter: "i", agent: bruno }]} value={vera.id} className="h-[420px] max-w-3xl rounded-xl" /> }
export const CityWords: S = { name: "With words over it", parameters: { layout: "fullscreen" }, render: () => <AgentCity label="A city at night whose buildings spell Studio" inset={{ bottom: 210 }} letters={[..."STUDIO"].map((letter, i) => ({ letter, agent: [omar, bruno, suki, nadia, pixel, vera][i] }))} className="h-[640px] w-full"><div className="flex h-full flex-col items-center justify-end gap-4 p-10 text-center"><h2 className="font-heading text-4xl font-medium">Six agents, one studio</h2><Button>Meet them</Button></div></AgentCity> }
export const Night: S = { name: "A night's work", parameters: { layout: "fullscreen" }, render: function R() { const [at, set] = React.useState<string | null>("p1"); return <NightShift label="The night of 28 December" agents={cast} runs={night} value={at} onValueChange={set} /> } }
export const Cut: S = { name: "Cut a model open", render: () => <AgentScope agent={nadia} className="max-w-4xl"><SectionCut name="Courtyard" massing={court} limit={{ height: 15 }} /></AgentScope> }
export const Radar: S = { name: "Options on one drawing", render: function R() { const [v, set] = React.useState("court"); return <AgentScope agent={nadia} className="max-w-3xl"><OptionRadar label="How the options do" measures={measures} options={scores} value={v} onValueChange={set} /></AgentScope> } }
export const Together: S = { name: "Others on the sheet", render: function R() {
  const spots: [number, number][] = [[20, 68], [33, 40], [52, 20], [78, 44], [60, 72]]
  const [i, set] = React.useState(0)
  React.useEffect(() => { const t = setInterval(() => !matchMedia("(prefers-reduced-motion: reduce)").matches && set((n) => n + 1), 2600); return () => clearInterval(t) }, [])
  const at = (n: number) => spots[(i + n) % spots.length]
  const people: PresentPerson[] = [{ id: "vera", name: "Vera", agent: vera, at: at(0), doing: ["Measuring stair 2", "Counting doors", "Reading the hall", "Checking windows", "Finding the exits"][i % 5] }, { ...lena, at: at(2) }, { id: "ida", name: "Ida", agent: pixel, at: at(3), doing: "Drawing" }]
  return <Presence people={people} className="max-w-3xl border border-border bg-white"><PlanDrawing /></Presence>
} }
export const Thread: S = { name: "A question on the stair", render: function R() {
  const [list, set] = React.useState(thread)
  const [settled, settle] = React.useState(false)
  const [writing, write] = React.useState<string>()
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  return <CommentThread title="Stair 2" className="max-w-md" people={everyone} comments={list} writing={writing} resolved={settled} onResolvedChange={settle} onReply={({ text, mentions }) => {
    set([...list, { id: String(list.length), by: "tom", time: "Now", text }])
    const agent = cast.find((a) => mentions.includes(a.id))
    if (agent) (write(agent.id), (timer.current = setTimeout(() => (write(undefined), set((l) => [...l, { id: `a${l.length}`, by: agent.id, time: "Now", text: "I'll look at it and mark what I find on the sheet." }])), 1800)))
  }} />
} }
export const Mention: S = { name: "Call someone by name", render: function R() { const [sent, set] = React.useState(""); return <div className="grid min-h-72 max-w-md content-start gap-3"><MentionInput label="Message" people={everyone} onSubmit={(m) => set(m.mentions.length ? `Goes to ${m.mentions.map((i) => everyone.find((p) => p.id === i)!.name).join(" and ")}` : "Goes to everyone")} /><p role="status" className="text-sm text-quiet">{sent || "Type @ and a letter, such as @v."}</p></div> } }
export const News: S = { name: "What happened", render: function R() { const [list, set] = React.useState(notifications); const read = (id?: string) => set(list.map((n) => (!id || n.id === id ? { ...n, unread: false } : n))); return <div className="grid max-w-md gap-6"><div className="flex items-center justify-between border-b border-border pb-2"><span className="font-heading text-lg font-semibold">Halden</span><NotificationBell items={list} onSelect={read} onReadAll={() => read()} /></div><Notifications items={list} onSelect={read} onReadAll={() => read()} /></div> } }
export const Tasks: S = { name: "Tasks in columns", render: function R() { const [list, set] = React.useState(tasks); return <TaskBoard label="Harbour Library" columns={columns} tasks={list} onMove={(id, column) => set([...list.filter((t) => t.id !== id), { ...list.find((t) => t.id === id)!, column }])} onSelect={() => {}} onAdd={(column) => set([...list, { id: `n${list.length}`, column, title: "A new task" }])} /> } }
export const Phases: S = { name: "Four months", render: () => <PhasePlan label="Harbour Library, phases" phases={phases} today={TODAY} /> }
export const FirstSteps: S = { name: "First steps", render: function R() { const [done, set] = React.useState(1); const steps = [["Make an agent", "", ""], ["Connect your model", "Agents read it. They change it only when you say so.", "Connect the model"], ["Give it a first task", "Something small, such as counting the floor area.", "Write a task"], ["Invite a colleague", "Two people and one agent is a good start.", "Invite someone"]]; return <Checklist title="Set up your studio" className="max-w-md" steps={steps.map(([title, note, action], i) => ({ id: String(i), title, note, action, done: i < done }))} onAction={() => set(done + 1)} /> } }
export const Versions: S = { name: "Go back", render: function R() { const [list, set] = React.useState(versions); const [v, pick] = React.useState("v3"); return <AgentScope agent={nadia} className="max-w-lg"><VersionHistory versions={list} value={v} onValueChange={pick} onRestore={(id) => set([list.find((x) => x.id === id)!, ...list.filter((x) => x.id !== id)])} /></AgentScope> } }
export const HalfAYear: S = { name: "Half a year", render: () => <AgentScope agent={nadia} className="max-w-3xl"><ActivityGrid label="Tasks finished" days={days} today={TODAY} /></AgentScope> }
export const Listing: S = { name: "In the shop window", render: function R() { const [mine, set] = React.useState<string[]>(["nadia"]); return <div className="grid max-w-4xl gap-4 sm:grid-cols-3">{[directory[2], directory[4], directory[0]].map((a) => <AgentListing key={a.agent.id} agent={a.agent} about={a.about} skills={a.skills} by={a.by} fact={a.fact} added={mine.includes(a.agent.id)} onAdd={() => set([...mine, a.agent.id])} onSelect={() => {}} />)}</div> } }
export const Evaluation: S = { name: "Three versions, eight questions", render: function R() { const [at, set] = React.useState<{ caseId: string; versionId: string } | null>({ caseId: "h2", versionId: "4" }); return <EvalMatrix className="max-w-3xl" label="Building code, 8 questions" cases={cases} versions={agentVersions} results={evals} value={at} onSelect={set} /> } }
export const Usage: S = { name: "What is left", render: () => <div className="grid max-w-3xl gap-10 sm:grid-cols-2"><UsageMeter label="Budget for December" limit={300} parts={usage} format={(n) => `$${n.toFixed(2)}`} expected={234} resets="Starts again on 1 January" /><UsageMeter label="Budget for the night" limit={40} parts={usage.slice(0, 2).map((u) => ({ ...u, amount: u.amount / 4 }))} format={(n) => `$${n.toFixed(2)}`} expected={52} /></div> }
export const Plans: S = { name: "What it costs", render: function R() { const [p, set] = React.useState("solo"); return <PlanPicker label="Choose a plan" plans={plans} current={p} onChoose={set} className="max-w-5xl" /> } }
export const Filters: S = { name: "Narrow a list", render: function R() { const [v, set] = React.useState<FilterValue>({ field: ["Design"], skill: ["Daylight"] }); const list = directory.filter((a) => (!v.field?.length || v.field.includes(a.field)) && (!v.skill?.length || a.skills.some((s) => v.skill.includes(s)))); const opts = (all: string[]) => [...new Set(all)].map((x) => ({ value: x, label: x, count: all.filter((y) => y === x).length })); return <div className="grid max-w-2xl gap-4"><FilterBar label="agents" value={v} onValueChange={set} count={list.length} filters={[{ id: "field", label: "Part of the work", options: opts(directory.map((a) => a.field)) }, { id: "skill", label: "Good at", options: opts(directory.flatMap((a) => a.skills)) }]} /><p className="text-sm">{list.map((a) => a.agent.name).join(", ") || "Nobody"}</p></div> } }
export const Tags: S = { name: "Several words", render: function R() { const [t, set] = React.useState(["Daylight", "Energy"]); return <div className="max-w-md"><Field label="Good at" hint="Press Enter after each one. Five at most.">{(c) => <TagInput {...c} value={t} onValueChange={set} noun="skill" max={5} placeholder="Daylight" />}</Field></div> } }
export const Walkthrough: S = { name: "A way round", render: function R() { const [open, set] = React.useState(false); return <div className="grid max-w-2xl gap-6"><div className="flex items-center justify-between gap-4 border-b border-border pb-3"><span id="tour-name" className="font-heading text-lg font-semibold">Harbour Library</span><Button id="tour-button" variant="outline" onClick={() => set(true)}>Show me round</Button></div><AgentHouse id="tour-house" {...house} floors={house.floors.slice(0, 1)} /><Tour open={open} onOpenChange={set} stops={[{ target: "#tour-name", title: "Your project", text: "Everything here belongs to one building." }, { target: "#tour-house", title: "Your agents", text: "The light is on where someone works. A yellow lamp means that they wait for you.", side: "top" }, { target: "#tour-button", title: "Come back any time", text: "This walk is always behind this button." }]} /></div> } }
