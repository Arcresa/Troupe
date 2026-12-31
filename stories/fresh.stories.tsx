import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { BookOpen, Box, Check, Eye, FileText, Hand, Heart, Languages, MessageSquare, Mic, Pencil, Ruler, Search, Send, Sun, ThumbsUp } from "lucide-react"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Artwork, artworkToSvg } from "@/components/troupe/artwork"
import { BentoGrid, BentoItem } from "@/components/troupe/bento-grid"
import { Button } from "@/components/troupe/button"
import { ConversationList, type ConversationItem } from "@/components/troupe/conversation-list"
import { DelegationTree, type Delegation } from "@/components/troupe/delegation-tree"
import { FeatureTable } from "@/components/troupe/feature-table"
import { Field } from "@/components/troupe/field"
import { FlipCard } from "@/components/troupe/flip-card"
import { FunnelChart } from "@/components/troupe/funnel-chart"
import { Gauge } from "@/components/troupe/gauge"
import { GhostInput } from "@/components/troupe/ghost-input"
import { Heatmap } from "@/components/troupe/heatmap"
import { ImageCrop, WHOLE_CROP } from "@/components/troupe/image-crop"
import { InlineEdit } from "@/components/troupe/inline-edit"
import { Input } from "@/components/troupe/input"
import { Label } from "@/components/troupe/label"
import { Leaderboard, type LeaderboardProps } from "@/components/troupe/leaderboard"
import { Lightbox } from "@/components/troupe/lightbox"
import { MassingModel } from "@/components/troupe/massing-model"
import { Notice } from "@/components/troupe/notice"
import { Pattern } from "@/components/troupe/pattern"
import { ProgressRing } from "@/components/troupe/progress-ring"
import { RadioCard } from "@/components/troupe/radio-card"
import { RadioGroup } from "@/components/troupe/radio-group"
import { ReactionBar, type Reaction } from "@/components/troupe/reaction-bar"
import { ScatterChart } from "@/components/troupe/scatter-chart"
import { ScrollProgress } from "@/components/troupe/scroll-progress"
import { Segmented } from "@/components/troupe/segmented"
import { SelectionMenu } from "@/components/troupe/selection-menu"
import { SkillCard } from "@/components/troupe/skill-card"
import { SlashInput } from "@/components/troupe/slash-input"
import { SpeedDial } from "@/components/troupe/speed-dial"
import { Sparkline } from "@/components/troupe/sparkline"
import { Switch } from "@/components/troupe/switch"
import { TiltCard } from "@/components/troupe/tilt-card"
import { Treemap } from "@/components/troupe/treemap"
import { TypingIndicator } from "@/components/troupe/typing-indicator"
import { Wizard } from "@/components/troupe/wizard"
import { cast, nadia, omar, pixel, suki, vera } from "./cast"
import { court, PlanDrawing, terraces } from "./project"

const meta = { title: "New parts" } satisfies Meta
export default meta
type S = StoryObj

const talks: ConversationItem[] = [
  { id: "1", title: "Nine options for the library", when: "9:12", group: "Today", agent: nadia, state: "working" as const, unread: 2, pinned: true },
  { id: "2", title: "Stair 2 and the new width", when: "8:40", group: "Today", agent: vera, unread: 1 },
  { id: "3", title: "Letter to the structural engineer", when: "8:05", group: "Today", agent: omar },
  { id: "4", title: "Permit drawings, sheets 14 to 22", when: "Yesterday", group: "Yesterday", agent: pixel },
  { id: "5", title: "Sun in the reading garden", when: "Yesterday", group: "Yesterday", agent: suki },
  { id: "6", title: "What the council asked in November", when: "24 Dec", group: "Last week", agent: omar },
]
export const Talks: S = { name: "A morning's conversations", render: function R() {
  const [at, set] = React.useState("2")
  const [list, setList] = React.useState(talks)
  return <ConversationList label="Conversations" conversations={list} value={at} onValueChange={(id) => (set(id), setList(list.map((c) => (c.id === id ? { ...c, unread: 0 } : c))))} onNew={() => set("")} actions={[{ label: "Pin or take down", onSelect: (id) => setList(list.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c))) }, { label: "Delete", destructive: true, onSelect: (id) => setList(list.filter((c) => c.id !== id)) }]} className="h-[30rem] w-full max-w-xs rounded-lg border border-border bg-background" />
} }

export const Typing: S = { name: "Two are writing", render: function R() { const [n, set] = React.useState(2); return <div className="grid justify-items-start gap-5"><TypingIndicator agents={[vera, omar, suki, nadia].slice(0, n)} /><Segmented label="How many" value={String(n)} onValueChange={(v) => set(+v)} options={["0", "1", "2", "4"].map((v) => ({ value: v, label: v }))} /></div> } }

const signs: Reaction[] = [{ id: "yes", label: "Agree", icon: <ThumbsUp />, count: 4, mine: true }, { id: "love", label: "Love it", icon: <Heart />, count: 2 }, { id: "look", label: "Looked at it", icon: <Eye />, count: 1 }, { id: "stop", label: "Wait", icon: <Hand />, count: 0 }, { id: "done", label: "Done", icon: <Check />, count: 0 }]
export const Reactions: S = { name: "Under a message", render: function R() {
  const [r, set] = React.useState(signs)
  return <div className="grid max-w-md gap-3"><p>The courtyard keeps the whole brief and stays under 15 m.</p><ReactionBar reactions={r} onToggle={(id) => set(r.map((x) => (x.id === id ? { ...x, mine: !x.mine, count: x.count + (x.mine ? -1 : 1) } : x)))} /></div>
} }

export const Skill: S = { name: "One skill", render: function R() { const [on, set] = React.useState(true); return <SkillCard name="Check the building code" about="Reads a sheet, finds the paragraphs that apply, and says what fails first." icon={<BookOpen />} uses={["PDF", "DWG", "Building code 2026"]} example="Does stair 2 meet the code?" enabled={on} onEnabledChange={set} onTry={() => {}} className="max-w-md" /> } }
export const Skills: S = { name: "What an agent can do", render: function R() {
  const [off, set] = React.useState<string[]>(["Speak other languages"])
  const all = [["Draw options", "Up to nine massing studies from one brief.", <Box key="1" />], ["Study the sun", "Light and shadow for any day of the year.", <Sun key="2" />], ["Measure a plan", "Areas and lengths, straight from the drawing.", <Ruler key="3" />], ["Speak other languages", "Letters and calls in eleven languages.", <Languages key="4" />]] as const
  return <div className="grid gap-3 sm:grid-cols-2">{all.map(([name, about, icon]) => <SkillCard key={name} name={name} about={about} icon={icon} enabled={!off.includes(name)} onEnabledChange={(on) => set(on ? off.filter((x) => x !== name) : [...off, name])} />)}</div>
} }

export const Ring: S = { name: "Twenty-two sheets", render: function R() { const [n, set] = React.useState(14); return <AgentScope agent={pixel} className="grid justify-items-center gap-5"><ProgressRing label="Sheets checked" value={n} max={22} dots={22} size={150}><span className="grid justify-items-center leading-none">{n}<span className="pt-1 text-[13px] font-normal text-quiet">of 22 sheets</span></span></ProgressRing><Button variant="outline" onClick={() => set(n >= 22 ? 0 : n + 1)}>{n >= 22 ? "Begin again" : "Next sheet"}</Button></AgentScope> } }
export const Rings: S = { name: "Side by side", render: () => <div className="flex flex-wrap gap-6">{cast.slice(0, 4).map((a, i) => <AgentScope key={a.id} agent={a} className="grid justify-items-center gap-2 text-sm"><ProgressRing label={`${a.name}'s work`} value={[82, 45, 100, 12][i]} /><span>{a.name}</span></AgentScope>)}</div> }

const job: Delegation = { id: "a", agent: nadia, task: "Finish the options for Thursday", state: "waiting", activity: "Waiting for two", asked: [
  { id: "b", agent: vera, task: "Check all nine against the code", state: "working", activity: "Option 6 of 9", asked: [{ id: "c", agent: omar, task: "Ask fire safety about stair 2", state: "done" }] },
  { id: "d", agent: suki, task: "Sun in the garden, 21 December", state: "working", activity: "14:00" },
  { id: "e", agent: pixel, task: "Draw the chosen one", state: "idle", activity: "After that" },
] }
export const Asked: S = { name: "Who asked whom", render: function R() { const [v, set] = React.useState("b"); return <DelegationTree label="Options for Thursday" root={job} value={v} onSelect={set} className="max-w-2xl" /> } }

const commands = [{ name: "check", about: "Against the building code", icon: <Search />, wants: "sheet" }, { name: "draw", about: "A new option", icon: <Pencil />, wants: "idea" }, { name: "sun", about: "Light on one day", icon: <Sun />, wants: "date" }, { name: "send", about: "To a consultant", icon: <Send />, wants: "name" }, { name: "note", about: "Keep it for later", icon: <FileText /> }]
export const Slash: S = { name: "Type a slash", render: function R() { const [said, set] = React.useState(""); return <div className="grid max-w-lg gap-3 pt-60"><SlashInput label="Message Vera" defaultValue="/" commands={commands} onSubmit={(m) => set(m.command ? `${m.command}: ${m.text || "nothing more"}` : m.text)} /><p role="status" className="min-h-5 text-sm text-quiet">{said && `Sent. ${said}`}</p></div> } }

const lines = ["The stair in the east wing is 1.10 m wide, and has to be 1.20 m for 180 people. Moving the west wall by 10 cm is enough.", "Please send us the loads for the hall by Thursday, so that we can close the section."]
export const Ghost: S = { name: "Finish my sentence", render: function R() {
  const [v, set] = React.useState("The stair in the east")
  return <GhostInput label="Letter to Lena Brandt" value={v} onValueChange={set} suggest={(t) => { const hit = lines.find((l) => l.toLowerCase().startsWith(t.toLowerCase())); return hit ? hit.slice(t.length) || null : /[.!?]\s*$/.test(t) ? `${t.endsWith(" ") ? "" : " "}${lines[1]}` : null }} className="max-w-xl" />
} }

export const Marked: S = { name: "Mark some words", render: function R() {
  const [did, set] = React.useState("")
  return <div className="grid max-w-xl gap-4 pt-10"><SelectionMenu actions={[{ id: "ask", label: "Ask Vera", icon: <MessageSquare /> }, { id: "note", label: "Keep", icon: <FileText /> }, { id: "say", label: "Read aloud", icon: <Mic /> }]} onAction={(id, text) => set(`${{ ask: "Asked about", note: "Kept", say: "Reading" }[id]}: “${text}”`)}><p className="text-lg leading-relaxed text-pretty">No part of the building, plant included, may rise above 15 m. Stairs that serve more than 150 people have to be 1.20 m wide, measured between the handrails.</p></SelectionMenu><p role="status" className="min-h-5 text-sm text-quiet">{did || "Mark a few words of the rule above."}</p></div>
} }

export const Rename: S = { name: "Rename a project", render: function R() { const [v, set] = React.useState("Harbour Library"); return <h3 className="w-full max-w-md font-heading text-3xl font-semibold"><InlineEdit label="Name of the project" value={v} onSave={(n) => (n.length > 40 ? "Keep it under 40 letters" : set(n))} /></h3> } }

const picture = `data:image/svg+xml;utf8,${encodeURIComponent(artworkToSvg("sun", { seed: "Harbour", ratio: 1.6, cells: 260 }))}`
export const Cropping: S = { name: "A cover from a picture", render: function R() { const [v, set] = React.useState(WHOLE_CROP); return <ImageCrop label="Cover of the project" src={picture} value={v} onValueChange={set} ratio={4 / 3} className="w-full max-w-md" /> } }
export const CropRound: S = { name: "For a round picture", render: function R() { const [v, set] = React.useState({ x: 0.45, y: 0.45, zoom: 1.4 }); return <ImageCrop label="Your picture" src={picture} value={v} onValueChange={set} round className="w-full max-w-xs" /> } }

export const NewProject: S = { name: "A new project", render: function R() {
  const [name, setName] = React.useState("")
  const [kind, setKind] = React.useState("new")
  const [mail, setMail] = React.useState(true)
  const [done, setDone] = React.useState(false)
  if (done) return <Notice title={`${name} is ready`} actions={<Button size="sm" variant="outline" onClick={() => (setDone(false), setName(""))}>Make another</Button>} className="max-w-xl">Nadia is reading the brief.</Notice>
  return (
    <Wizard
      label="New project" onFinish={() => setDone(true)} finish="Create project" className="max-w-xl"
      steps={[
        { id: "name", title: "What is it called?", content: <Field label="Name">{(c) => <Input {...c} value={name} onChange={(e) => setName(e.target.value)} placeholder="Harbour Library" />}</Field>, check: () => (name.trim() ? undefined : "Give it a name first") },
        { id: "kind", title: "What kind of work is it?", content: <RadioGroup aria-label="Kind of work" value={kind} onValueChange={setKind}><RadioCard value="new" label="A new building" /><RadioCard value="old" label="Work on an old one" description="Agents ask for a survey first" /></RadioGroup> },
        { id: "news", title: "Do you want to be told?", content: <Label className="flex items-center gap-3 text-sm"><Switch checked={mail} onCheckedChange={setMail} />Send me a summary every morning</Label> },
      ]}
    />
  )
} }

export const Look: S = { name: "Drawings and pictures", render: () => (
  <Lightbox label="Harbour Library" pictures={[
    { id: "1", title: "Ground floor", note: "Sheet A-101", content: <div className="grid size-full place-items-center bg-white p-3"><PlanDrawing fixed /></div> },
    { id: "2", title: "Low sun over the quay", note: "Drawn for the council", content: <Artwork kind="sun" seed="Harbour" tone="signal" className="h-full" /> },
    { id: "3", title: "Arches along the water", note: "Study 4", content: <Artwork kind="arches" seed="Harbour" tone="ochre" className="h-full" /> },
    { id: "4", title: "The harbour, mapped", note: "Survey, October", content: <Artwork kind="contours" seed="Harbour" tone="verdigris" className="h-full" /> },
  ]} />
) }

const add = [{ id: "draw", label: "Draw an option", icon: <Pencil /> }, { id: "talk", label: "Talk", icon: <Mic /> }, { id: "file", label: "Add a file", icon: <FileText /> }]
export const Dialled: S = { name: "Add something", render: function R() { const [did, set] = React.useState(""); return <div className="flex h-72 w-full max-w-md items-end justify-end border border-border p-4"><p role="status" className="flex-1 self-start text-sm text-quiet">{did && `Chosen: ${add.find((a) => a.id === did)?.label}`}</p><SpeedDial label="Add something" actions={add} onSelect={set} defaultOpen /></div> } }

export const Bento: S = { name: "A studio at a glance", render: () => (
  <BentoGrid label="What the studio does">
    <BentoItem title="Nine options from one brief" about="Every one of them keeps the rules." wide={2} tall={2} tone="dark" href="#components-massing-model"><MassingModel massing={court} label="Courtyard" spin className="mx-auto h-full max-w-lg" /></BentoItem>
    <BentoItem title="Light, hour by hour" tone="dark"><Artwork kind="sun" seed="Harbour" tone="signal" ratio={2} live className="h-full" /></BentoItem>
    <BentoItem title="A night's work" about="Tasks finished while you slept"><AgentScope agent={pixel} className="grid h-full place-items-center px-4 pt-4"><Sparkline label="Rising" values={[3, 5, 4, 8, 7, 11, 13, 12, 17]} width={260} height={90} className="w-full text-agent-ink" /></AgentScope></BentoItem>
    <BentoItem title="Height under control"><AgentScope agent={suki} className="grid h-full place-items-center pt-4"><Gauge label="Roof" value={14.2} max={18} close={14} over={15} size={170} /></AgentScope></BentoItem>
    <BentoItem title="Always somebody at work" wide={2}><div className="relative flex h-full items-center justify-center gap-4"><Pattern name="plus" size={28} className="text-border" />{cast.slice(0, 5).map((a) => <AgentAvatar key={a.id} agent={a} state="working" size={64} decorative className="relative" />)}</div></BentoItem>
  </BentoGrid>
) }

export const Flip: S = { name: "An agent and its facts", render: () => (
  <AgentScope agent={nadia} className="w-full max-w-xs"><FlipCard label="Nadia" className="h-96" front={<div className="grid h-full grid-rows-[1fr_auto] bg-[#0e0e0d] text-[#f3f1ec]"><div className="grid place-items-center"><AgentAvatar agent={nadia} size={224} frame="none" decorative /></div><div className="p-5"><p className="font-heading text-2xl font-semibold">Nadia</p><p className="text-sm opacity-75">Studies massing and options</p></div></div>} back={<div className="grid h-full content-start gap-4 p-5 text-sm"><p className="pe-10 font-heading text-lg font-semibold">What she is good at</p><p className="text-muted-foreground">Nine options from one brief, in about four minutes. She asks when two rules disagree.</p><Button variant="outline" className="w-fit">Give her a brief</Button></div>} /></AgentScope>
) }

export const Tilt: S = { name: "Move over it", render: () => (
  <TiltCard className="h-80 w-full max-w-xs" above={<div className="flex h-full flex-col justify-end p-5 text-[#f3f1ec]"><p className="font-heading text-3xl leading-none font-semibold">Terraces</p><p className="pt-1.5 text-sm">Option 4 of 9</p></div>}><div className="grid h-full place-items-center bg-[#0e0e0d]"><MassingModel massing={terraces} label="Terraces" className="w-3/4 pb-16" /></div></TiltCard>
) }

export const Reading: S = { name: "Down a long page", render: function R() {
  const box = React.useRef<HTMLDivElement>(null)
  const [look, set] = React.useState("line")
  return <div className="grid w-full max-w-lg gap-4"><div className="border border-border"><div className="flex min-h-10 items-center justify-end p-1"><ScrollProgress scroller={box} look={look as "line"} /></div><div ref={box} tabIndex={0} role="region" aria-label="Report" className="h-64 overflow-y-auto border-t border-border p-5 text-sm text-muted-foreground">{["The site is a quay from 1911, with the harbour on the south.", "The limit is 15 m, plant included.", "Nadia drew nine options. The courtyard keeps the whole brief.", "Stair 2 has to be 10 cm wider.", "The permit goes in on 22 January."].map((t) => <p key={t} className="min-h-28 text-base">{t}</p>)}</div></div><Segmented label="Look" value={look} onValueChange={set} options={[{ value: "line", label: "Line" }, { value: "dots", label: "Dots" }, { value: "number", label: "Number" }]} className="w-fit" /></div>
} }

const hoursOf = Array.from({ length: 12 }, (_, i) => `${i + 7}`)
const busy = ["Mon", "Tue", "Wed", "Thu", "Fri"].map((label, d) => ({ label, values: hoursOf.map((_, h) => Math.max(0, Math.round(14 * Math.exp(-((h - 3 - (d % 2)) ** 2) / 5) + 9 * Math.exp(-((h - 8) ** 2) / 4) - (d === 4 ? 4 : 0) + ((d * 7 + h * 5) % 4) - 1))) }))
export const Busy: S = { name: "When questions come in", render: function R() { const [look, set] = React.useState("size"); return <AgentScope agent={vera} className="grid w-full max-w-2xl gap-4"><Heatmap label="Questions by hour" columns={hoursOf} rows={busy} look={look as "size"} /><Segmented label="Look" value={look} onValueChange={set} options={[{ value: "size", label: "Size" }, { value: "fill", label: "Fill" }]} className="w-fit" /></AgentScope> } }

const tried = [["Courtyard", 3480, 78, "Built"], ["Terraces", 3710, 71, "Built"], ["Towers", 4120, 58, "Dropped"], ["Long bar", 3290, 52, "Dropped"], ["Two bars", 3560, 64, "Dropped"], ["Ring", 3850, 82, "Open"], ["Comb", 3640, 69, "Open"], ["Stack", 4040, 74, "Open"], ["Pavilions", 4310, 88, "Open"]].map(([label, x, y, kind], i) => ({ id: String(i), label: label as string, x: x as number, y: y as number, kind: kind as string }))
export const Options: S = { name: "Nine options", render: () => <AgentScope agent={nadia} className="w-full max-w-3xl"><ScatterChart label="What every option costs and gives" points={tried} across="Cost per m²" up="Daylight in the hall" formatX={(v) => `€${v.toLocaleString("en")}`} formatY={(v) => `${v}%`} /></AgentScope> }

export const Lost: S = { name: "From question to answer", render: () => <AgentScope agent={omar} className="w-full max-w-2xl"><FunnelChart label="Letters to consultants in December" stages={[{ label: "Written", value: 148 }, { label: "Sent", value: 131 }, { label: "Opened", value: 117 }, { label: "Answered", value: 64 }, { label: "Settled", value: 52 }]} /></AgentScope> }

const rooms = [["Reading hall", 1200, "Reading"], ["Children's library", 420, "Reading"], ["Quiet rooms", 360, "Reading"], ["Event hall", 350, "Public"], ["Workshops", 240, "Work"], ["Café", 180, "Public"], ["Staff rooms", 150, "Work"], ["Foyer", 130, "Public"], ["Store", 90, "Work"], ["Toilets", 70, "Work"]].map(([label, value, group]) => ({ id: label as string, label: label as string, value: value as number, group: group as string }))
export const Rooms: S = { name: "Rooms by floor area", render: () => <AgentScope agent={suki} className="w-full max-w-4xl"><Treemap label="Harbour Library, 3,190 m²" parts={rooms} format={(v) => `${v.toLocaleString("en")} m²`} /></AgentScope> }

const board: LeaderboardProps["entries"] = [{ id: "ida", name: "Ida", agent: pixel, score: 142, was: 1 }, { id: "vera", name: "Vera", agent: vera, score: 118, was: 3 }, { id: "nadia", name: "Nadia", agent: nadia, score: 96, was: 2 }, { id: "omar", name: "Omar", agent: omar, score: 71, was: 4 }, { id: "suki", name: "Suki", agent: suki, score: 48, was: 5 }]
export const Board: S = { name: "Tasks this month", render: function R() { const [list, set] = React.useState(board); return <div className="grid w-full max-w-xl gap-4"><Leaderboard label="Tasks finished in December" entries={list} /><Button variant="outline" className="w-fit" onClick={() => set(list.map((e, i) => ({ ...e, was: undefined, score: e.score + ((i * 37 + e.score) % 61) })))}>A week later</Button></div> } }

export const Compare: S = { name: "Three ways to work", render: () => (
  <FeatureTable
    label="Three ways to work with an agent" className="w-full max-w-4xl"
    options={[{ id: "ask", name: "Asks first", note: "Every step" }, { id: "act", name: "Acts, then tells", note: "Most people begin here", best: true, action: <Button size="sm">Choose this</Button> }, { id: "free", name: "On its own", note: "A report every morning" }]}
    groups={[
      { title: "Without asking", features: [{ label: "Read drawings", values: { ask: true, act: true, free: true } }, { label: "Change drawings", values: { ask: false, act: true, free: true } }, { label: "Send letters", values: { ask: false, act: false, free: true } }] },
      { title: "With you", features: [{ label: "Questions a day", values: { ask: "About 20", act: "About 4", free: "Fewer than 1" } }, { label: "Can be undone", values: { ask: true, act: "For a week", free: "For a week" } }] },
    ]}
  />
) }
