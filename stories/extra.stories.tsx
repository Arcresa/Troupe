import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AnswerCompare } from "@/components/troupe/answer-compare"
import { AreaChart } from "@/components/troupe/area-chart"
import { Banner } from "@/components/troupe/banner"
import { Button } from "@/components/troupe/button"
import { CopyButton } from "@/components/troupe/copy-button"
import { Countdown } from "@/components/troupe/countdown"
import { DescriptionList } from "@/components/troupe/description-list"
import { Dial } from "@/components/troupe/dial"
import { DonutChart } from "@/components/troupe/donut-chart"
import { Gauge } from "@/components/troupe/gauge"
import { KnowledgeMap, type KnowledgeSource } from "@/components/troupe/knowledge-map"
import { Marquee } from "@/components/troupe/marquee"
import { MassingModel } from "@/components/troupe/massing-model"
import { PromptLibrary, type SavedPrompt } from "@/components/troupe/prompt-library"
import { Rating } from "@/components/troupe/rating"
import { Response } from "@/components/troupe/response"
import { RunReplay, type ReplayMoment } from "@/components/troupe/run-replay"
import { Segmented } from "@/components/troupe/segmented"
import { ShortcutList } from "@/components/troupe/shortcut-list"
import { NO_SIGNATURE, SignaturePad } from "@/components/troupe/signature-pad"
import { TableOfContents } from "@/components/troupe/table-of-contents"
import { TextReveal } from "@/components/troupe/text-reveal"
import { TimeField } from "@/components/troupe/time-field"
import { Timeline } from "@/components/troupe/timeline"
import { cast, nadia, omar, pixel, suki, vera } from "./cast"
import { court, terraces, towers } from "./project"

const meta = { title: "Extra parts" } satisfies Meta
export default meta
type S = StoryObj

const road = [
  { id: "brief", title: "Brief agreed", when: "2 November", detail: "1,850 m² over three floors, with a reading garden.", state: "done" as const },
  { id: "scheme", title: "Courtyard chosen", when: "4 December", detail: "Nadia drew nine options. The council chose the third.", state: "done" as const },
  { id: "drawings", title: "Drawings for the permit", when: "29 December", detail: "Ida is on sheet 14 of 22.", state: "working" as const },
  { id: "permit", title: "Permit sent in", when: "22 January", state: "idle" as const },
  { id: "tender", title: "Tender opens", when: "1 March", state: "idle" as const },
]
export const Road: S = { name: "A project's way", render: () => <AgentScope agent={pixel}><Timeline label="Harbour Library" items={road} className="max-w-xl" /></AgentScope> }
export const RoadAcross: S = { name: "From left to right", render: () => <AgentScope agent={pixel}><Timeline label="Harbour Library" items={road.map(({ detail: _, ...r }) => r)} orientation="horizontal" /></AgentScope> }

export const Passing: S = { name: "Agents going by", render: () => <Marquee label="agents">{cast.map((a) => <span key={a.id} className="flex items-center gap-2.5 text-sm font-medium"><AgentAvatar agent={a} size={36} decorative />{a.name}</span>)}</Marquee> }

const how = ["Not useful", "Some of it", "Good", "Very good", "Could not be better"]
export const Rated: S = { name: "Say how good it was", render: function R() { const [v, set] = React.useState(0); return <AgentScope agent={nadia} className="grid gap-2"><p className="text-sm font-medium">How good was this plan?</p><Rating label="How good was this plan?" value={v} onValueChange={set} words={how} /></AgentScope> } }
export const Average: S = { name: "Read only, with parts of a square", render: () => <AgentScope agent={nadia} className="flex items-center gap-3 text-sm"><Rating label="Average of 48 answers" value={4.4} size="sm" /><span className="tabular-nums">4.4 from 48 answers</span></AgentScope> }

export const Starts: S = { name: "When it runs", render: function R() { const [v, set] = React.useState("07:30"); return <div className="grid justify-items-start gap-2 text-sm"><span aria-hidden className="font-medium">Runs every morning at</span><TimeField label="Runs every morning at" value={v} onValueChange={set} /></div> } }
export const Half: S = { name: "Morning and afternoon", render: function R() { const [v, set] = React.useState("14:00"); return <TimeField label="Site visit" value={v} onValueChange={set} clock={12} step={30} from="08:00" to="18:00" /> } }

export const Knobs: S = { name: "How an agent answers", render: function R() {
  const [warm, setWarm] = React.useState(40); const [long, setLong] = React.useState(300)
  return <AgentScope agent={omar} className="flex flex-wrap gap-10"><Dial label="Freedom" value={warm} onValueChange={setWarm} format={(v) => `${v}%`} /><Dial label="Words in an answer" value={long} onValueChange={setLong} min={50} max={800} step={50} /></AgentScope>
} }

export const Readings: S = { name: "Three readings", render: () => (
  <AgentScope agent={suki} className="grid gap-8 sm:grid-cols-3"><Gauge label="Daylight in the hall" value={74} format={(v) => `${v}%`} /><Gauge label="Height of the roof" value={14.2} max={18} close={14} over={15} format={(v) => `${v} m`} /><Gauge label="Budget for December" value={318} max={400} close={260} over={300} format={(v) => `€${v}`} /></AgentScope>
) }

const hours = [{ label: "Drawings", value: 142 }, { label: "Building code", value: 88 }, { label: "Options", value: 61 }, { label: "Letters", value: 34 }, { label: "Sun studies", value: 19 }]
export const Shares: S = { name: "Where the hours went", render: () => <AgentScope agent={pixel}><DonutChart label="Hours in December" parts={hours} total="hours" className="max-w-2xl" /></AgentScope> }

const weeks = ["2 Nov", "9 Nov", "16 Nov", "23 Nov", "30 Nov", "7 Dec", "14 Dec", "21 Dec"].map((label, i) => ({ label, values: [[12, 18, 26, 31, 38, 44, 41, 52][i], [4, 9, 12, 22, 19, 28, 31, 27][i], [0, 2, 5, 4, 11, 9, 14, 18][i]] }))
export const Stacked: S = { name: "Tasks by week", render: function R() { const [mode, set] = React.useState("stacked"); return <AgentScope agent={nadia} className="grid gap-4"><AreaChart label="Tasks finished" series={["Ida", "Vera", "Omar"]} points={weeks} mode={mode as "share"} /><Segmented className="w-fit" label="Show" value={mode} onValueChange={set} options={[{ value: "stacked", label: "Tasks" }, { value: "share", label: "Share" }]} /></AgentScope> } }

export const Copied: S = { name: "An address and a code", render: () => <div className="grid justify-items-start gap-4 text-sm"><span className="flex items-center gap-2">halden.studio/harbour <CopyButton value="https://halden.studio/harbour" label="Copy the address" /></span><CopyButton words variant="outline" label="Copy invitation code" value="HB-2291" /></div> }

export const News: S = { name: "News for everyone", render: function R() {
  const [open, set] = React.useState(true)
  return <div className="min-h-32 border border-border">{open ? <Banner title="Halden Studio is closed until 4 January" pattern="hatch" onDismiss={() => set(false)} action={<Button variant="link" size="sm" className="text-inherit">Who to call</Button>}>Agents go on working at night.</Banner> : <div className="p-4"><Button variant="outline" onClick={() => set(true)}>Show it again</Button></div>}</div>
} }

export const Signing: S = { name: "Sign a sheet", render: function R() { const [v, set] = React.useState(NO_SIGNATURE); return <SignaturePad label="Your signature under sheet A-301" value={v} onValueChange={set} className="max-w-lg" /> } }

export const Arriving: S = { name: "Three ways to arrive", render: function R() {
  const [how, set] = React.useState("words")
  return <div className="grid gap-6"><h3 className="min-h-24 max-w-2xl font-heading text-3xl leading-tight font-semibold"><TextReveal key={how} how={how as "words"}>The courtyard keeps the whole brief, and stays under the new height limit.</TextReveal></h3><Segmented className="w-fit" label="How it arrives" value={how} onValueChange={set} options={[{ value: "words", label: "Words" }, { value: "letters", label: "Letters" }, { value: "search", label: "Search" }]} /></div>
} }

export const Blind: S = { name: "A blind test", render: function R() {
  const [v, set] = React.useState("")
  return (
    <AnswerCompare
      question="Does stair 2 meet the code for a public library?" value={v} onValueChange={set}
      answers={[
        { id: "a", name: "Answer A", agent: v ? vera : undefined, content: <Response>{"Not yet. It is **1.10 m** wide and has to be **1.20 m** for 180 people.\n\nMoving the west wall by 10 cm is enough."}</Response>, facts: ["8 s", "4 sources"] },
        { id: "b", name: "Answer B", agent: v ? omar : undefined, content: <Response>{"Stairs in public buildings have to be wide enough for the number of people who use them. It is best to check this with your local authority."}</Response>, facts: ["3 s", "No sources"] },
      ]}
    />
  )
} }

const box = (form: React.ComponentProps<typeof MassingModel>["massing"], name: string) => <div className="mx-auto max-w-64 bg-[#0e0e0d]"><MassingModel massing={form} label={name} /></div>
const moments: ReplayMoment[] = [
  { id: "1", at: 0, title: "Read the new height limit", state: "thinking", content: <p className="max-w-prose text-base">“No part of the building, plant included, may rise above 15 m.”</p> },
  { id: "2", at: 42, title: "Tried two towers", state: "working", content: box(towers, "Two towers") },
  { id: "3", at: 118, title: "Tried terraces", state: "working", content: box(terraces, "Terraces") },
  { id: "4", at: 201, title: "Asked which side matters more", state: "waiting", content: <p className="max-w-prose text-base">“The garden, or the view of the harbour?” Lena answered: the garden.</p> },
  { id: "5", at: 236, title: "Drew the courtyard", state: "done", content: box(court, "Courtyard") },
]
export const Replay: S = { name: "Watch a run again", render: () => <AgentScope agent={nadia}><RunReplay label="Nadia, nine options" moments={moments} length={262} start={118} className="max-w-3xl" /></AgentScope> }

const prompts: SavedPrompt[] = [
  { id: "code", title: "Check a sheet against the code", topic: "Checking", text: "Check {sheet} against the building code for {use}. List what fails first, with the paragraph and what would fix it.", examples: { sheet: "A-301", use: "a public library" } },
  { id: "compare", title: "Compare two versions", topic: "Checking", text: "What changed between {first version} and {second version}? Only say what a builder has to know.", examples: { "first version": "14 December", "second version": "29 December" } },
  { id: "letter", title: "Write to a consultant", topic: "Letters", text: "Write to {who} about {what}. Short, friendly, with one clear question at the end.", examples: { who: "Lena Brandt", what: "the span over the hall" } },
  { id: "minutes", title: "Minutes of a meeting", topic: "Letters", text: "Turn my notes into minutes: what was decided, who does what, and by when." },
  { id: "sun", title: "Sun on one day", topic: "Studies", text: "How much sun does {place} get on {day}, hour by hour?", examples: { place: "the garden", day: "21 December" } },
]
export const Prompts: S = { name: "Prompts of a studio", render: function R() { const [said, set] = React.useState(""); return <div className="grid gap-3"><PromptLibrary label="Studio prompts" prompts={prompts} onUse={set} action="Ask Vera" /><p role="status" className="min-h-10 text-sm text-muted-foreground">{said && `Sent: ${said}`}</p></div> } }

const chapters = [["site", "The site", 1, "A quay from 1911, 62 m long, with the harbour on the south and a road on the north."], ["rules", "Rules", 1, "The limit is 15 m, plant included. Stairs for 180 people have to be 1.20 m wide."], ["height", "Height", 2, "The hall is 9 m high inside. The roof ends at 14.2 m."], ["options", "Options", 1, "Nadia drew nine. Three were shown to the council."], ["next", "What is next", 1, "Ida finishes the permit drawings by 22 January."]] as const
export const Contents: S = { name: "Beside a long text", render: function R() {
  const box = React.useRef<HTMLDivElement>(null)
  return <div className="grid h-96 grid-cols-[9rem_minmax(0,1fr)] gap-6 border border-border sm:grid-cols-[12rem_minmax(0,1fr)]"><TableOfContents label="In this report" scroller={box} offset={40} items={chapters.map(([id, label, depth]) => ({ id: `toc-${id}`, label, depth }))} className="p-4 pe-0" /><div ref={box} tabIndex={0} role="region" aria-label="Report" className="relative overflow-y-auto p-4">{chapters.map(([id, label, depth, text]) => <section key={id} className="pb-28"><h4 id={`toc-${id}`} className={depth === 1 ? "scroll-mt-4 font-heading text-xl font-semibold" : "scroll-mt-4 font-medium"}>{label}</h4><p className="pt-1.5 text-sm text-muted-foreground">{text}</p></section>)}</div></div>
} }

const facts = [{ label: "Address", value: "Quay 4, Halden", copy: "Quay 4, Halden" }, { label: "Floor area", value: "1,850 m²" }, { label: "Client", value: "City of Halden" }, { label: "Architect", value: "Mara Lind" }, { label: "Permit number", value: "HB-2291", copy: "HB-2291" }]
export const Facts: S = { name: "Facts about a project", render: () => <DescriptionList items={facts} className="max-w-lg" /> }
export const FactsGrid: S = { name: "In a grid", render: () => <DescriptionList items={facts.map(({ copy: _, ...f }) => f)} layout="grid" /> }

export const Keys: S = { name: "Try a shortcut", render: () => <ShortcutList groups={[{ title: "Everywhere", shortcuts: [{ keys: ["Mod", "K"], does: "Search" }, { keys: ["Mod", "J"], does: "Ask an agent" }, { keys: ["?"], does: "Show this list" }] }, { title: "On a sheet", shortcuts: [{ keys: ["Shift", "D"], does: "Add a dimension" }, { keys: ["ArrowLeft"], does: "Sheet before" }, { keys: ["ArrowRight"], does: "Next sheet" }] }]} /> }

export const Tender: S = { name: "Until the tender closes", render: function R() { const [until] = React.useState(() => new Date(Date.now() + 1000 * (86400 * 3 + 3600 * 5 + 60 * 12 + 40))); return <Countdown label="Tender closes" until={until} /> } }
export const Soon: S = { name: "In a small place", render: function R() { const [until] = React.useState(() => new Date(Date.now() + 1000 * 754)); return <Countdown size="sm" label="Ida starts again in" until={until} done="Ida is back" /> } }

const T = { code: "Building code", site: "The site", past: "Past projects", mail: "Letters", studies: "Studies" }
const known: KnowledgeSource[] = [
  ...["Stairs and exits", "Height and plant", "Fire compartments", "Ramps", "Handrails", "Daylight in libraries", "Toilets"].map((title, i) => ({ id: `c${i}`, title, topic: T.code, weight: [0.9, 0.6, 0.7, 0.3, 0.4, 0.5, 0.2][i] })),
  ...["Survey of the quay", "Soil report", "Photos, October", "Tide tables"].map((title, i) => ({ id: `s${i}`, title, topic: T.site, weight: [0.9, 0.6, 0.5, 0.2][i] })),
  ...["School in Moss", "Town hall, Fredriks", "Ferry terminal", "Museum store", "Chapel"].map((title, i) => ({ id: `p${i}`, title, topic: T.past, weight: [0.6, 0.8, 0.5, 0.3, 0.3][i] })),
  ...["From Lena Brandt", "From the council", "From the neighbours"].map((title, i) => ({ id: `m${i}`, title, topic: T.mail, weight: [0.5, 0.7, 0.2][i] })),
  ...["Sun, 21 December", "Wind on the quay", "Cost per m²", "Embodied carbon"].map((title, i) => ({ id: `t${i}`, title, topic: T.studies, weight: [0.4, 0.3, 0.7, 0.4][i] })),
]
export const Map: S = { name: "What went into an answer", render: function R() { const [id, set] = React.useState<string | null>(null); return <AgentScope agent={vera} className="grid max-w-3xl gap-3"><KnowledgeMap label="What Vera has read" sources={known} used={["c0", "c4", "s0", "p1", "m1"]} onSelect={set} /><p role="status" className="min-h-5 text-sm text-muted-foreground">{known.find((k) => k.id === id)?.title && `Open: ${known.find((k) => k.id === id)!.title}`}</p></AgentScope> } }
