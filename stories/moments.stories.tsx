import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Plus } from "lucide-react"
import { avatarLevels, resolveRecipe } from "@/lib/troupe/avatar-engine"
import { DOT_INK, drawDots, placeDots } from "@/lib/troupe/dot-shapes"
import { AgentScope } from "@/components/troupe/agent-scope"
import { BranchMap, type Turn } from "@/components/troupe/branch-map"
import { Button } from "@/components/troupe/button"
import { Callouts } from "@/components/troupe/callouts"
import { ChapterNav } from "@/components/troupe/chapter-nav"
import { type ContextItem, ContextTray } from "@/components/troupe/context-tray"
import { DotMorph } from "@/components/troupe/dot-morph"
import { EffortPicker } from "@/components/troupe/effort-picker"
import { GroundedText } from "@/components/troupe/grounded-text"
import { LiveActivity } from "@/components/troupe/live-activity"
import { MassingModel } from "@/components/troupe/massing-model"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { ScrollScene } from "@/components/troupe/scroll-scene"
import { ScrubNumber } from "@/components/troupe/scrub-number"
import { Slider } from "@/components/troupe/slider"
import { StickyNote } from "@/components/troupe/sticky-note"
import { ToolCall } from "@/components/troupe/tool-call"
import { UndoNotice } from "@/components/troupe/undo-notice"
import { VoteTally } from "@/components/troupe/vote-tally"
import { bruno, nadia, omar, pixel, suki, vera } from "./cast"
import { court } from "./project"

/** Small parts for moments that every agent product has: taking back, choosing how hard to try, seeing what it sees. */
const meta: Meta = { title: "Moments" }
export default meta
type S = StoryObj

export const TakeItBack: S = { render: function R() {
  const [n, again] = React.useState(0)
  return <div className="grid max-w-lg gap-3" key={n}><UndoNotice title="Sent to 3 consultants" detail="Nobody has opened it yet" seconds={12} onUndo={() => {}} /><UndoNotice title="Moved 14 sheets to the archive" seconds={30} onUndo={() => {}} /><Button variant="ghost" size="sm" className="justify-self-start" onClick={() => again(n + 1)}>Do it again</Button></div>
} }
export const HowHard: S = { render: function R() {
  const [v, set] = React.useState("careful")
  return <div className="max-w-2xl"><EffortPicker label="How thorough should Vera be?" value={v} onValueChange={set} options={[{ value: "quick", label: "A quick look", description: "Reads the title blocks only", time: "20 seconds", cost: "$0.01", weight: 3 }, { value: "careful", label: "Careful", description: "Reads every sheet once", time: "4 minutes", cost: "$0.18", weight: 14 }, { value: "all", label: "Leave nothing out", description: "Measures everything twice", time: "25 minutes", cost: "$1.40", weight: 36 }]} /></div>
} }
const SEES: ContextItem[] = [
  { id: "orders", label: "What she was told", kind: "talk", size: 4200, fixed: true },
  { id: "plan", label: "Ground floor, A-101", kind: "picture", size: 18000, why: "you have it open" },
  { id: "rules", label: "Building code 2026", kind: "file", size: 86000, why: "she always reads it" },
  { id: "rooms", label: "Rooms.xlsx", kind: "sheet", size: 12000 },
  { id: "notice", label: "City notice on heights", kind: "page", size: 5400 },
]
export const WhatSheSees: S = { render: function R() {
  const [items, set] = React.useState(SEES)
  const gone = SEES.filter((s) => !items.includes(s))
  return <div className="max-w-md"><ContextTray title="What Vera can see" items={items} limit={150000} onRemove={(id) => set(items.filter((i) => i.id !== id))}>{gone.length ? gone.map((g) => <Button key={g.id} size="sm" variant="outline" onClick={() => set(SEES.filter((s) => s === g || items.includes(s)))}><Plus /> {g.label}</Button>) : <p className="text-[13px] text-quiet">Take something away, and it can't be used in the next answer.</p>}</ContextTray></div>
} }
export const AtAGlance: S = { render: function R() {
  const [n, set] = React.useState(46)
  React.useEffect(() => { const t = setInterval(() => set((v) => (v >= 100 ? 12 : v + 2)), 1600); return () => clearInterval(t) }, [])
  return (
    <div className="grid max-w-md gap-4">
      <div className="flex min-w-0 items-center justify-end gap-3 bg-muted p-1.5"><LiveActivity size="line" agent={pixel} title="Lower the roof line" step="Sheet 9 of 14" progress={n} left="3 min" /></div>
      <LiveActivity agent={nadia} title="Nine options for the quay" step={`Testing option ${Math.min(9, 1 + Math.floor(n / 11))}`} progress={n} left="about 4 min" />
      <LiveActivity agent={omar} state="waiting" title="Letters to the consultants" step="Wants to send 3 letters"><Button size="sm" variant="agent">Send them</Button><Button size="sm" variant="outline">Later</Button></LiveActivity>
    </div>
  )
} }
export const WhatIsWhat: S = { name: "What is what", render: () => (
  <Callouts label="The parts of a tool call" points={[
    { id: "mark", at: [0, 11], side: "start", title: "A mark and a sentence", text: "Nine states, nine shapes. “Tested 9 options” says more than “run_test”." },
    { id: "in", at: [0, 40], side: "start", title: "What went in", text: "Folded away until somebody wants to know." },
    { id: "time", at: [100, 11], side: "end", title: "A short result", text: "Always at the end of the row." },
    { id: "out", at: [100, 72], side: "end", title: "What came out", text: "The real thing, and a button to copy it." },
  ]}><AgentScope agent={nadia}><ToolCall title="Tested 9 options" state="output-available" detail="2.1 sec" input={{ limit: "15 m", area: "6,200 m²" }} output={{ best: "Courtyard", height_m: 14.6 }} defaultOpen /></AgentScope></Callouts>
) }
export const WhoIsForWhat: S = { name: "Who is for what", render: function R() {
  const [late, set] = React.useState(false)
  return <div className="grid max-w-3xl gap-4"><VoteTally label="Which roof?" options={[{ id: "flat", label: "Flat roof" }, { id: "saw", label: "Sawtooth roof" }]} votes={late ? [{ agent: nadia, for: "saw", why: "Light from the north in every room." }, { agent: suki, for: "saw", why: "11% more daylight.", moved: true }, { agent: bruno, for: "flat", why: "€90,000 less." }] : [{ agent: nadia, for: "saw", why: "Light from the north in every room." }, { agent: suki, why: "I have not measured it yet." }, { agent: bruno, for: "flat", why: "€90,000 less." }]} /><Button size="sm" variant="outline" className="justify-self-start" onClick={() => set(!late)}>{late ? "Before she measured" : "Suki has measured it"}</Button></div>
} }
const TALK: Turn[] = [
  { id: "1", title: "How high may it be?", by: "You" }, { id: "2", after: "1", title: "15 metres, plant included", by: "Nadia" },
  { id: "3", after: "2", title: "Try a courtyard", by: "You" }, { id: "4", after: "3", title: "14.6 m, 78% daylight", by: "Nadia", note: "fits the brief" }, { id: "5", after: "4", title: "Now add a second stair", by: "You" },
  { id: "6", after: "2", title: "Try terraces instead", by: "You" }, { id: "7", after: "6", title: "13.8 m, 84% daylight", by: "Nadia", note: "150 m² too small" },
  { id: "8", after: "4", title: "Turn it to the water", by: "You", note: "not finished" },
]
export const TwoWays: S = { name: "Another way through", render: function R() {
  const [at, set] = React.useState("5")
  return <div className="max-w-md"><BranchMap label="Ways through this conversation" turns={TALK} value={at} onValueChange={set} /></div>
} }
export const Notes: S = { render: () => <div className="grid max-w-2xl grid-cols-2 gap-5 sm:grid-cols-4"><StickyNote by="Mara" tilt={-2}>Where do I leave a wet umbrella?</StickyNote><StickyNote by={vera} tilt={1}>Three notes are about the door.</StickyNote><StickyNote by="Jon" tone="glass" tilt={-1}>A bench that looks at the ships</StickyNote><StickyNote tone="signal" tilt={2}>Stay open until ten</StickyNote></div> }
export const EverySentence: S = { render: () => (
  <div className="max-w-4xl"><AgentScope agent={vera}><GroundedText label="How high may the library be?" claims={[
    { id: "a", text: "Buildings on the quay may rise 15 metres above the street.", from: { source: { title: "City notice: building heights on the quay", url: "https://example.com/quay-height" }, before: "The council decided on 12 January.", quote: "From 1 March, buildings on the quay may rise 15 metres above street level.", after: "Earlier permits keep their height" } },
    { id: "b", text: "Machines on the roof count as well.", from: { source: { title: "Planning rules, section 4.2", url: "https://example.org/rules/4-2" }, before: "For the height of a building,", quote: "rooftop plant and lift overruns count towards the height,", after: "unless they are set back by more than 3 metres" } },
    { id: "c", text: "So the roof itself should stay under 14.6 metres." },
  ]} /></AgentScope></div>
) }

/* ------------------------------------------------------------ for telling a story --- */

const form = (seed: string, cells: number) => avatarLevels(resolveRecipe(seed), { cells })
/** Four pictures of one size: a dot, a line, a button and a form. */
const useFour = () => React.useMemo(() => {
  const [w, h] = [120, 72]
  const blank = { cells: w, levels: new Uint8Array(w * h) }
  const draw = (f: (c: CanvasRenderingContext2D) => void) => drawDots(w, h, f)
  return [
    draw((c) => ((c.fillStyle = DOT_INK.tile), c.fillRect(58, 34, 4, 4))),
    draw((c) => ((c.fillStyle = DOT_INK.body), c.fillRect(20, 35, 80, 2))),
    draw((c) => ((c.fillStyle = DOT_INK.body), c.fillRect(30, 24, 60, 24), (c.fillStyle = DOT_INK.tile), c.fillRect(42, 34, 36, 4))),
    placeDots(blank, form(nadia.avatar!, 64), 28, 4),
  ]
}, [])
export const FromOneDot: S = { render: function R() {
  const [at, set] = React.useState(1.45)
  const four = useFour()
  return <AgentScope agent={nadia} className="dark grid max-w-2xl gap-5 bg-[#0e0e0d] p-6 text-foreground"><DotMorph pictures={four} at={at} label="Dots on their way from a line to a form" /><Slider label="How far it is" value={[at * 100]} max={300} step={1} formatValue={(v) => `${Math.round(v / 3)}%`} onValueChange={([v]) => set(v / 100)} /></AgentScope>
} }
export const StandsStill: S = { name: "A scene that stands still", render: function R() {
  const pane = React.useRef<HTMLDivElement>(null)
  return (
    <ScrollArea label="A day on the quay" viewportRef={pane} className="h-[26rem] max-w-2xl border border-border" viewportClassName="@container-size">
      <p className="grid h-32 place-items-center text-quiet">Scroll on, the day goes by</p>
      <ScrollScene scroller={pane} length={1.6}>{(at) => <AgentScope agent={suki} className="grid h-full grid-rows-[minmax(0,1fr)_auto] bg-[#0e0e0d] text-[#f3f1ec]"><MassingModel massing={court} label="The courtyard scheme through a day" hour={7 + at * 11} cells={150} className="mx-auto w-full max-w-md self-center" /><p className="p-4 text-center font-heading text-2xl font-semibold tabular-nums">{String(Math.floor(7 + at * 11)).padStart(2, "0")}:{at * 11 % 1 >= 0.5 ? "30" : "00"}</p></AgentScope>}</ScrollScene>
      <p className="grid h-40 place-items-center text-quiet">Evening</p>
    </ScrollArea>
  )
} }
const PARTS = [["Quay", "ochre"], ["Rooms", "glass"], ["Light", "signal"], ["Cost", "verdigris"], ["What next", "iris"]]
export const Chapters: S = { render: function R() {
  const pane = React.useRef<HTMLDivElement>(null)
  return (
    <div className="grid max-w-3xl gap-3">
      <ChapterNav label="Chapters of the report" scroller={pane} chapters={PARTS.map(([t]) => ({ id: `ch-${t.toLowerCase().replace(" ", "-")}`, title: t }))} />
      <ScrollArea label="The report" viewportRef={pane} className="h-80 border border-border">{PARTS.map(([t, tone], i) => <AgentScope key={t} tone={tone} asChild><section id={`ch-${t.toLowerCase().replace(" ", "-")}`} className="grid h-72 content-center gap-2 bg-agent-soft px-8"><h2 tabIndex={-1} className="font-heading text-3xl font-semibold outline-none">{t}</h2><p className="text-quiet">Chapter {i + 1}</p></section></AgentScope>)}</ScrollArea>
    </div>
  )
} }
export const PullANumber: S = { render: function R() {
  const [n, set] = React.useState(4)
  const [p, put] = React.useState(12)
  return <AgentScope agent={bruno}><p className="max-w-xl font-heading text-2xl leading-relaxed font-medium">With <ScrubNumber label="Agents" min={1} max={9} value={n} onValueChange={set} format={(v) => `${v} ${v === 1 ? "agent" : "agents"}`} /> and <ScrubNumber label="Runs a day" min={2} max={60} step={2} value={p} onValueChange={put} format={(v) => `${v} runs a day`} /> it comes to <strong className="tabular-nums">€{Math.round(n * p * 0.21 * 22).toLocaleString("en")}</strong> a month.</p></AgentScope>
} }
