import * as React from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react"
import { AGENT_STATE_INFO, AGENT_STATES, type AgentState } from "@/lib/troupe/agent"
import { encodeRecipe, recipeFromSeed, resolveRecipe } from "@/lib/troupe/avatar-engine"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { StateMark } from "@/components/troupe/state-mark"
import { Approval, type ApprovalDecision } from "@/components/troupe/approval"
import { Button, focusRing } from "@/components/troupe/button"
import { DitherField } from "@/components/troupe/dither"
import { type Board, DraftingTable } from "@/components/troupe/drafting-table"
import { InputGroup, InputGroupInput } from "@/components/troupe/input-group"
import { Segmented } from "@/components/troupe/segmented"
import { IconButton } from "@/components/troupe/icon-button"
import { MassingModel } from "@/components/troupe/massing-model"
import { SelectionFrame } from "@/components/troupe/selection-frame"
import { TideField } from "@/components/troupe/tide-field"
import { ToolCall } from "@/components/troupe/tool-call"
import { cn } from "@/lib/utils"
import { inbox, nadia, omar } from "../../stories/cast"
import { court, terraces, towers } from "../../stories/project"
import { WorkspaceDemo } from "../../stories/workspace-demo"
import { ITEMS, PAGES, saveFile, Specimen, useWide } from "../lib"
import HEIGHTS from "../table.json"

/* ------------------------------------------------------------------ hero --- */

const START = encodeRecipe(resolveRecipe(nadia.avatar!))
const NAMES = ["Atlas", "Kenji", "Quay", "Plaza", "Ines", "Omar", "Juno", "Loggia", "Mila", "Portico", "Noor", "Atrium"]
function Hero() {
  const [name, setName] = React.useState("")
  const [state, setState] = React.useState<AgentState>("idle")
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([])
  const recipe = name.trim() ? recipeFromSeed(name.trim().toLowerCase()) : resolveRecipe(START)
  const type = (value: string) => {
    setName(value)
    // The new form is built up once, then stands.
    timers.current.forEach(clearTimeout)
    setState("working")
    timers.current = [setTimeout(() => setState("done"), 1900), setTimeout(() => setState("idle"), 3600)]
  }
  React.useEffect(() => () => timers.current.forEach(clearTimeout), [])
  return (
    <AgentScope tone={recipe.tone} className="dark relative flex h-full flex-col overflow-hidden bg-background text-foreground">
      <TideField shape="edges" dot={3} level={state === "idle" ? 0.62 : 0.95} speed={state === "idle" ? 0.6 : 1.8} />
      <div className="relative grid flex-1 grid-cols-[minmax(0,1fr)] items-center gap-x-10 gap-y-12 p-6 sm:p-12 lg:grid-cols-[minmax(0,1fr)_28rem]">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-7">
          <h1 tabIndex={-1} className="max-w-[11ch] font-heading text-[46px] leading-[0.95] font-medium text-balance outline-none sm:text-[84px] lg:text-[92px]">Agent interfaces for architecture</h1>
          <p className="max-w-[42ch] text-lg text-quiet">{PAGES.length} parts for design tools with agents in them, laid out on one table. Every agent is a form, grown from its name.</p>
          <InputGroup className="max-w-md min-h-14 border-input bg-background pe-1.5!">
            <InputGroupInput aria-label="Agent name" value={name} onChange={(e) => type(e.target.value)} placeholder="Type a name" autoComplete="off" spellCheck={false} maxLength={40} className="text-lg" />
            <Button size="lg" className="h-11 px-5 text-sm" onClick={() => type(NAMES.filter((n) => n !== name)[Math.floor(Math.random() * (NAMES.length - 1))])}>Surprise me</Button>
          </InputGroup>
        </div>
        <SelectionFrame className="mx-auto w-full max-w-[28rem]" label={name || "Nadia"} note={encodeRecipe(recipe)}>
          <AgentAvatar recipe={recipe} agent={{ id: "hero", name: name || "Nadia" }} state={state} size={448} frame="none" interactive className="block h-auto! w-full! bg-background" />
        </SelectionFrame>
      </div>
      <Segmented label="Show a state" value={state} onValueChange={(v) => (timers.current.forEach(clearTimeout), setState(v as AgentState))} options={AGENT_STATES.map((s) => ({ value: s, label: AGENT_STATE_INFO[s].label, icon: <StateMark state={s} size={14} className="text-current" /> }))} className="relative w-full border-t border-border bg-background [&>button]:h-10 [&>button]:flex-auto [&>button]:justify-center [&>button]:px-3 [&>span]:bg-secondary" />
    </AgentScope>
  )
}

/* ---------------------------------------------------------------- boards --- */

/** One plot, one building after another. */
function Reel() {
  const SHOW: [string, string][] = [["vaults.signal.1.2.0.0.0", "a single dome"], ["stairs.signal.1.0.2.0.0", "a spiral stair"], ["terraces.signal.0.2.4.0.0", "stepped terraces"], ["blocks.signal.0.7.2.0.0", "city blocks"], ["fins.signal.6.4.4.0.0", "a ring of fins"], ["shell.signal.0.6.2.0.0", "a folded roof"]]
  const [i, setI] = React.useState(0)
  React.useEffect(() => {
    const t = setInterval(() => document.documentElement.dataset.motion !== "off" && !matchMedia("(prefers-reduced-motion: reduce)").matches && setI((n) => (n + 1) % SHOW.length), 3200)
    return () => clearInterval(t)
  }, [SHOW.length])
  return <AgentScope tone="signal" className="dark relative grid h-full place-items-center overflow-hidden bg-background p-6"><DitherField from="corners" className="text-agent" /><MassingModel massing={SHOW[i][0]} label={`A dithered model of ${SHOW[i][1]}`} spin site={false} cells={128} hour={14.5} className="relative w-full max-w-md" /></AgentScope>
}
const CROWD = Array.from({ length: 70 }, (_, i) => encodeRecipe(recipeFromSeed(`crowd-${i}`)))
/** A quarter of a city, one agent to a plot. */
function Crowd() {
  const [on, set] = React.useState(-1)
  React.useEffect(() => {
    const t = setInterval(() => document.documentElement.dataset.motion !== "off" && !matchMedia("(prefers-reduced-motion: reduce)").matches && set(Math.floor(Math.random() * CROWD.length)), 2400)
    return () => clearInterval(t)
  }, [])
  return <div role="img" aria-label="Seventy agents, each with a form of its own" className="dark grid h-full grid-cols-7 bg-background sm:grid-cols-10">{CROWD.map((c, i) => <AgentAvatar key={c} agent={{ id: c, name: c }} recipe={resolveRecipe(c)} state={i === on ? "working" : "idle"} size={96} decorative frame="none" className="h-auto! w-full!" />)}</div>
}
/** A tool call that runs, finishes, and can be run again. */
function LiveTool() {
  const [running, setRunning] = React.useState(true)
  React.useEffect(() => {
    if (!running) return
    const t = setTimeout(() => setRunning(false), 3600)
    return () => clearTimeout(t)
  }, [running])
  return (
    <AgentScope agent={omar} state={running ? "working" : "done"} className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div className="flex items-end gap-4"><AgentAvatar agent={omar} state={running ? "working" : "done"} size={180} /><Button variant="outline" size="sm" aria-disabled={running} onClick={() => setRunning(true)}>Run it again</Button></div>
      <ToolCall title={running ? "Reading 14 sheets" : "Read 14 sheets"} state={running ? "input-available" : "output-available"} detail={running ? undefined : "3.6 sec"} />
    </AgentScope>
  )
}
function LiveApproval() {
  const [d, setD] = React.useState<ApprovalDecision | null>(null)
  const { id: _, agent, waiting: __, ...ask } = inbox[0]
  return <AgentScope agent={agent} state={d ? "done" : "waiting"} className="grid grid-cols-[minmax(0,1fr)] gap-3"><Approval {...ask} decision={d} onDecide={setD} />{d && <Button variant="outline" size="sm" className="justify-self-start" onClick={() => setD(null)}>Ask me again</Button>}</AgentScope>
}

/* What is on the table. Every quarter has columns, and every board is as high as what lies on it: the heights are
   measured by scripts/measure-table.mjs, so that nothing floats in an empty frame and nothing is cut off. */

/** Fills the width it is given. Parts that are meant to be narrow stand in the middle of it. */
const spec = (of: string, className?: string) => <div className={cn("grid h-full grid-cols-[minmax(0,1fr)] content-center p-7 [&_.min-h-dvh]:min-h-0", className)}><div className="grid min-w-0 grid-cols-[minmax(0,1fr)] [&>*]:mx-auto [&>*]:w-full"><Specimen of={of} /></div></div>
/** A whole scene that brings its own margins. */
const scene = (of: string) => <div className="[&_.min-h-dvh]:min-h-0"><Specimen of={of} /></div>
interface Plot { part: string; content: React.ReactNode; title?: string; /** Only for what has no height of its own. */ high?: number }
interface Quarter { name: string; columns: [width: number, plots: Plot[]][] }
const p = (part: string, of: string, high?: number): Plot => ({ part, content: spec(of), high })
const s = (part: string, of: string): Plot => ({ part, content: scene(of) })
const [GAP, HEAD, STREET] = [100, 300, 260]
/** Three streets, each with its quarters under each other. The start is in the middle of the middle one. */
const STREETS: (Quarter | "hero")[][] = [
  [
    { name: "Decide", columns: [
      [660, [{ part: "approval", content: <div key="a" className="p-7"><LiveApproval /></div> }, p("question", "decisions/ClarifyingQuestion"), p("undo-notice", "moments/TakeItBack")]],
      [720, [p("change-preview", "agents/BeforeItChanges"), p("plan", "work/EditablePlan")]],
      [820, [p("vote-tally", "moments/WhoIsForWhat"), p("effort-picker", "moments/HowHard")]],
    ] },
    { name: "Run", columns: [
      [620, [{ part: "tool-call", content: <div key="t" className="p-7"><LiveTool /></div> }, p("live-activity", "moments/AtAGlance"), p("agent-memory", "agents/Remembered")]],
      [820, [p("run-trace", "agents/TimeSpent"), { part: "agent-avatar", content: <Crowd key="c" />, title: "Agent avatars", high: 580 }]],
      [760, [p("schedule", "agents/Scheduled"), p("background-runs", "parts/RunsOpen"), p("context-tray", "moments/WhatSheSees")]],
    ] },
    { name: "Answer", columns: [
      [760, [p("rich-response", "content/Whole"), p("event-card", "content/Meeting")]],
      [860, [p("photo-group", "content/Photos"), p("data-profile", "content/Profile"), p("formula-steps", "content/Working"), p("diagram", "content/Flow")]],
      [760, [p("sheet-preview", "content/Sheet"), p("mail-draft", "content/Letter"), p("document-preview", "content/Report")]],
    ] },
  ],
  [
    { name: "Design", columns: [
      [1180, [p("design-options", "studio/Options"), p("stacking", "studio/Floors")]],
      [640, [{ part: "massing-model", content: <Reel key="r" />, high: 560 }, p("adjacency-matrix", "studio/Neighbours")]],
    ] },
    "hero",
    { name: "Work", columns: [
      [1300, [{ part: "agent-workspace", content: <div key="w" className="h-full max-lg:h-[44rem]"><WorkspaceDemo landmark={false} onSaveFile={saveFile} /></div>, high: 820 }, p("scroll-area", "parts/ScrollAreas"), p("flow", "ai/Workflow")]],
      [520, [{ part: "voice-bar", content: <div key="v" className="dark grid h-full content-center bg-background"><Specimen of="parts/Speaking" /></div>, high: 600 }, p("bar-chart", "more/Columns"), p("branch-map", "moments/TwoWays"), p("theme-toggle", "more/DayAndNight")]],
    ] },
  ],
  [
    { name: "Experience", columns: [
      [1240, [s("live-answer", "ways/TurnPage"), s("agent-council", "ways/CouncilPage"), s("teach-recorder", "ways/TeachPage")]],
      [1240, [s("agent-browser", "ways/BrowserPage"), s("margin-companion", "ways/MarginPage"), s("note-wall", "ways/WallPage"), s("quick-ask", "ways/LinePage")]],
    ] },
    { name: "Draw", columns: [
      [1240, [p("drawing-review", "studio/Review"), p("area-schedule", "studio/Areas"), p("callouts", "moments/WhatIsWhat")]],
      [1240, [p("issue-list", "studio/Issues"), p("drawing-compare", "studio/Revisions"), p("grounded-text", "moments/EverySentence")]],
    ] },
    { name: "Colour", columns: [
      [1180, [p("artwork-studio", "art/Studio"), p("dot-loader", "art/Rounds"), p("bento-grid", "fresh/Bento")]],
      [640, [p("tide", "tide/Turn"), p("tide-field", "tide/Field"), p("dot-text", "art/Board"), p("exploded-view", "art/Apart")]],
    ] },
  ],
]
const HERO = [1320, 760]
const high = (q: Plot) => q.high ?? (HEIGHTS as Record<string, number>)[q.part] ?? 400
type Placed = Plot & { x: number; y: number; width: number; height: number }
const QUARTERS: { name: string; at: [number, number]; width: number; height: number; plots: Placed[] }[] = []
let hero: [number, number] = [0, 0]
let left = 0
const edges: number[] = [-90]
const ends = STREETS.map((street) => {
  let y = 60
  let wide = 0
  for (const q of street) {
    if (q === "hero") {
      hero = [left, y]
      y += HERO[1] + STREET
      wide = Math.max(wide, HERO[0])
      continue
    }
    let x = left
    const plots: Placed[] = []
    const tall = Math.max(...q.columns.map(([width, list]) => {
      let at = y + HEAD
      for (const one of list) (plots.push({ ...one, x, y: at, width, height: high(one) }), (at += high(one) + GAP))
      x += width + GAP
      return at - GAP
    }))
    QUARTERS.push({ name: q.name, at: [left, y], width: x - GAP - left, height: tall - y, plots })
    wide = Math.max(wide, x - GAP - left)
    y = tall + STREET
  }
  left += wide + STREET
  edges.push(left - STREET / 2)
  return y - STREET
})
const [WIDTH, HEIGHT] = [left - STREET, Math.max(...ends)]
const ORDER = QUARTERS.flatMap((q) => q.plots)
const STOPS = ["hero", ...ORDER.map((o) => o.part)]
const titleOf = (part: string) => (part === "hero" ? "Troupe" : (ORDER.find((o) => o.part === part)?.title ?? ITEMS[part].title))
const BOARDS: Board[] = [
  { id: "hero", title: "Troupe", bare: true, x: hero[0], y: hero[1], width: HERO[0], height: HERO[1], content: <Hero /> },
  ...ORDER.map(({ part, x, y, width, height, content }) => ({ id: part, title: titleOf(part), x, y, width, height, content, action: <a href={`#components-${part}`} className={cn("inline-flex shrink-0 items-center gap-1 rounded-sm text-quiet hover:text-foreground hover:underline", focusRing)}>Open<span className="sr-only"> {titleOf(part)}</span><ArrowUpRight aria-hidden className="size-4 rtl:-scale-x-100" /></a> })),
]

/** The site plan under the boards: names of the quarters, the streets between them, and a few buildings beside the names. */
function Ground() {
  const MODELS = [towers, terraces, court]
  return (
    <>
      <svg width={WIDTH + 200} height={HEIGHT + 200} viewBox={`-100 -100 ${WIDTH + 200} ${HEIGHT + 200}`} className="absolute -top-[100px] -left-[100px] text-input" fill="none" stroke="currentColor">
        <g strokeDasharray="26 8 4 8">{edges.map((x) => <path key={x} d={`M${x} -60V${HEIGHT + 60}`} />)}{QUARTERS.map((q) => <path key={q.name} d={`M${q.at[0] - 90} ${q.at[1] - STREET / 2 + 40}H${q.at[0] + q.width + 90}`} />)}</g>
      </svg>
      {QUARTERS.map((q) => <p key={q.name} style={{ left: q.at[0] - 12, top: q.at[1] - 10 }} className="absolute font-heading text-[230px] leading-none font-medium text-foreground/90">{q.name}</p>)}
      <AgentScope tone="concrete">
        <MassingModel massing={towers} label="" site={false} cells={140} hour={16} className="absolute w-[480px] bg-transparent" style={{ left: hero[0] + HERO[0] + 40, top: hero[1] + 240 }} />
        {QUARTERS.map((q, i) => <div key={q.name} className="absolute w-[330px]" style={{ left: q.at[0] + q.width - 330, top: q.at[1] - 34 }}><MassingModel massing={MODELS[i % 3]} label="" site={false} cells={112} hour={9 + ((i * 5) % 8)} className="bg-transparent" /></div>)}
      </AgentScope>
    </>
  )
}

/** Each quarter as a piece of the table, with its name and all its boards. */
const AREAS = QUARTERS.map((q) => ({ id: `area:${q.name}`, x: q.at[0], y: q.at[1], width: q.width, height: q.height }))
const areaOf = (at: string | null) => (at === null ? "all" : at === "hero" ? "hero" : at.startsWith("area:") ? at : `area:${QUARTERS.find((q) => q.plots.some((o) => o.part === at))!.name}`)

/** Remembered while the page is open: where someone stood on the table before they opened a part. */
let last: string | null = "hero"
let arrived = false

export function Table() {
  const wide = useWide()
  const [at, setAt] = React.useState<string | null>(last)
  const [intro] = React.useState(!arrived)
  React.useEffect(() => void (arrived = true), [])
  const see = (id: string | null) => ((last = id), setAt(id))
  const area = areaOf(at)
  const inside = QUARTERS.find((q) => `area:${q.name}` === area)?.plots.map((o) => o.part) ?? STOPS
  const step = (by: number) => {
    const from = STOPS.indexOf(at ?? "")
    see(from < 0 ? (by > 0 ? inside[0] : inside.at(-1)!) : STOPS[(from + by + STOPS.length) % STOPS.length])
  }
  if (!wide) return <div className="pb-28"><div className="min-h-[44rem]"><Hero /></div><div className="px-4 pt-10 sm:px-6"><DraftingTable label="The kit" boards={BOARDS.slice(1)} width={WIDTH} height={HEIGHT} value={null} stackBelow={99999} /></div></div>
  const board = at !== null && !at.startsWith("area:")
  return (
    <div className="relative h-full">
      <DraftingTable label="Drafting table" boards={BOARDS} areas={AREAS} width={WIDTH} height={HEIGHT} value={at} onValueChange={see} ground={<Ground />} intro={intro} inset={20} insetTop={64} stackBelow={0} className="h-full" />
      <div className="pointer-events-none absolute inset-x-0 top-7 z-10 flex justify-center px-10">
        <div className="pointer-events-auto flex max-w-full items-center gap-1 border border-border bg-background p-1">
          <Segmented label="Go to" value={area} onValueChange={(v) => see(v === "all" ? null : v)} options={[{ value: "hero", label: "Start" }, ...QUARTERS.map((q) => ({ value: `area:${q.name}`, label: q.name })), { value: "all", label: "Everything" }]} className="flex-nowrap bg-transparent p-0 [&>button]:px-3 [&>span]:bg-secondary [&>span]:shadow-none" />
          <span className="ms-1 flex items-center border-s border-border ps-1"><IconButton label="Board before" side="bottom" onClick={() => step(-1)}><ArrowLeft className="rtl:rotate-180" /></IconButton><span role="status" className="hidden w-32 truncate text-center text-[13px] xl:block">{board ? titleOf(at) : `${inside.length} boards`}</span><IconButton label="Next board" side="bottom" onClick={() => step(1)}><ArrowRight className="rtl:rotate-180" /></IconButton></span>
        </div>
      </div>
      <p className="pointer-events-none absolute start-9 bottom-5 z-10 hidden bg-background px-3 py-1.5 text-[13px] text-quiet lg:block">{board ? "Scroll to move, hold Ctrl and scroll to zoom" : "Press a board to go to it"}</p>
    </div>
  )
}
