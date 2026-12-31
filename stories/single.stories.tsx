import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Info, Moon, Send, Sun, Trash2 } from "lucide-react"
import type { Autonomy } from "@/components/troupe/autonomy-picker"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentAvatarStack } from "@/components/troupe/agent-avatar-stack"
import { AgentCard, AgentPanel } from "@/components/troupe/agent-card"
import { AgentIdentity } from "@/components/troupe/agent-identity"
import { AgentMessage } from "@/components/troupe/agent-message"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentSelect } from "@/components/troupe/agent-select"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from "@/components/troupe/alert-dialog"
import { Arrivals } from "@/components/troupe/arrivals"
import { Attachments, type AttachmentFile } from "@/components/troupe/attachments"
import { AutonomyPicker } from "@/components/troupe/autonomy-picker"
import { AutonomySelect } from "@/components/troupe/autonomy-select"
import { Badge } from "@/components/troupe/badge"
import { BarList } from "@/components/troupe/bar-list"
import { Button } from "@/components/troupe/button"
import { Card } from "@/components/troupe/card"
import { Checkbox } from "@/components/troupe/checkbox"
import { Citation } from "@/components/troupe/citation"
import { Combobox } from "@/components/troupe/combobox"
import { CommandDialog } from "@/components/troupe/command-dialog"
import { Confidence } from "@/components/troupe/confidence"
import { ContextMeter } from "@/components/troupe/context-meter"
import { DropZone } from "@/components/troupe/drop-zone"
import { EmptyState } from "@/components/troupe/empty-state"
import { Field } from "@/components/troupe/field"
import { fleet, nadia, omar, pixel, sources, suki, vera, cast, bruno } from "./cast"
import { FleetSummary } from "@/components/troupe/fleet-summary"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/troupe/hover-card"
import { Input } from "@/components/troupe/input"
import { Kbd } from "@/components/troupe/kbd"
import { Label } from "@/components/troupe/label"
import { LineChart } from "@/components/troupe/line-chart"
import { MassingModel } from "@/components/troupe/massing-model"
import { MessageActions } from "@/components/troupe/message-actions"
import { Metric } from "@/components/troupe/metric"
import { MultiCombobox } from "@/components/troupe/multi-combobox"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/troupe/popover"
import { Progress } from "@/components/troupe/progress"
import { RadioCard } from "@/components/troupe/radio-card"
import { RadioGroup, RadioItem } from "@/components/troupe/radio-group"
import { Response } from "@/components/troupe/response"
import { Roll } from "@/components/troupe/roll"
import { ScrollRegion } from "@/components/troupe/scroll-region"
import { Segmented } from "@/components/troupe/segmented"
import { Separator } from "@/components/troupe/separator"
import { Skeleton } from "@/components/troupe/skeleton"
import { SourceLink } from "@/components/troupe/source-link"
import { StackTrace } from "@/components/troupe/stack-trace"
import { Slider } from "@/components/troupe/slider"
import { Suggestions } from "@/components/troupe/suggestions"
import { Swap } from "@/components/troupe/swap"
import { Switch } from "@/components/troupe/switch"
import { Textarea } from "@/components/troupe/textarea"
import { UserMessage } from "@/components/troupe/user-message"
import { VoiceBar } from "@/components/troupe/voice-bar"
import { VoiceLevels } from "@/components/troupe/voice-levels"
import { court, options, PlanDrawing } from "./project"
import { Stage, useShown } from "./shown"
import { costs } from "./studio-data"

const meta: Meta = { title: "One by one" }
export default meta
type S = StoryObj

/* --------------------------------------------------------------- identity --- */
export const Stacks: S = { render: () => <div className="grid justify-items-start gap-6"><AgentAvatarStack agents={[nadia, omar, vera]} /><AgentAvatarStack size={56} agents={cast.map((a, i) => ({ ...a, state: i === 1 ? "waiting" : "working" }))} /><div className="flex items-center gap-3 text-sm"><AgentAvatarStack size={28} agents={cast} max={3} />Six agents on the Harbour Library</div></div> }
export const Trays: S = { render: () => <div className="grid max-w-3xl gap-4 sm:grid-cols-2">{[nadia, omar].map((a, i) => <AgentScope key={a.id} agent={a}><AgentCard><p className="flex items-center gap-2.5 px-4 pt-3 pb-1 text-sm font-medium text-agent-ink"><AgentAvatar agent={a} size={28} decorative />{["Tested 9 options", "Wrote 3 letters"][i]}</p><AgentPanel className="grid gap-2 text-sm">{i ? <p>The structure works at 14.6 metres. New sections are attached, and answers are welcome until Thursday.</p> : <MassingModel massing={court} label="Courtyard" cells={96} site={false} />}</AgentPanel></AgentCard></AgentScope>)}</div> }
export const ChooseShort: S = { render: function A() { const [id, set] = React.useState("vera"); return <div className="flex max-w-md flex-wrap items-center gap-2 border border-border p-3 text-sm">Ask <AgentSelect label="Agent" agents={[nadia, bruno, pixel, omar, vera, { ...suki, state: "offline" }]} value={id} onValueChange={set} /> to check this sheet</div> } }
export const StateWords: S = { render: () => <div className="grid max-w-md gap-3">{([[nadia, "working", "Testing 6 of 9 options"], [omar, "speaking", undefined], [vera, "waiting", "Needs your answer"], [pixel, "done", "Drew 4 sections"], [suki, "error", "The weather file is missing"]] as const).map(([a, s, t]) => <AgentScope key={a.id} agent={a} className="flex items-center justify-between gap-4 border-b border-border pb-3"><AgentIdentity agent={a} size="sm" /><AgentStateLabel state={s}>{t}</AgentStateLabel></AgentScope>)}</div> }

/* ----------------------------------------------------------- conversation --- */
export const Asked: S = { render: () => <div className="grid max-w-xl gap-2"><UserMessage>Can the library still work under the new height limit?</UserMessage><UserMessage>And please keep the garden. The client loves it.</UserMessage></div> }
export const Answered: S = { render: () => <div className="grid max-w-xl gap-6"><AgentMessage agent={nadia}><Response>{"Yes. **Courtyard** keeps the garden and stays 40 cm under the limit."}</Response></AgentMessage><AgentMessage agent={vera} state="working" activity="Reading section 4.2"><Skeleton className="w-3/4" /><Skeleton className="w-1/2" /></AgentMessage></div> }
export const Actions: S = { render: function A() { const [v, set] = React.useState<"good" | "bad" | null>("good"); return <div className="grid max-w-xl gap-3"><Response>{"Courtyard is the best of nine options. It keeps the whole brief."}</Response><MessageActions text="Courtyard is the best of nine options." onRetry={() => {}} feedback={v} onFeedback={set} /></div> } }
export const FirstWords: S = { render: function F() { const [t, set] = React.useState(""); return <AgentScope agent={nadia} className="grid max-w-xl gap-4"><Suggestions onSelect={set} items={["Test massing under the new height limit", "Compare daylight in the three best options", "What does the city say about roof plant?"]} /><p role="status" className="text-sm text-quiet">{t && `You asked: ${t}`}</p></AgentScope> } }
export const OnlyFiles: S = { render: function F() { const [list, set] = React.useState<AttachmentFile[]>([{ id: "1", name: "harbour-library-ground-floor-revision-D.pdf", size: 4_200_000, note: "14 sheets found" }, { id: "2", name: "survey.ifc", size: 88_000_000, progress: 46 }, { id: "3", name: "soil-report.docx", size: 900_000, error: "The upload stopped. Check your connection and try again." }]); return <AgentScope agent={nadia} className="max-w-lg"><Attachments files={list} onRemove={(id) => set(list.filter((f) => f.id !== id))} onRetry={(id) => set(list.map((f) => (f.id === id ? { ...f, error: undefined, progress: 20 } : f)))} /></AgentScope> } }
export const Drop: S = { render: function D() { const [t, say] = React.useState(""); return <div className="grid max-w-lg gap-3"><DropZone hint="PDF, DWG or IFC, up to 200 MB" accept=".pdf,.dwg,.ifc" maxSize={200e6} onFiles={(f) => say(`${f.length} added`)} onReject={(f) => say(`${f.length} not added`)} /><p role="status" className="text-sm text-quiet">{t}</p></div> } }
export const NothingYet: S = { render: () => <EmptyState picture={<MassingModel massing={court} label="" aria-hidden role="presentation" cells={96} standing={0.2} className="w-56 bg-transparent" />} title="No options yet" actions={<Button>Test some options</Button>}>Nadia compares them with the brief and the height limit, and shows them here.</EmptyState> }

/* --------------------------------------------------------------- evidence --- */
export const InTheText: S = { render: () => <p className="max-w-xl text-[17px] leading-relaxed">Buildings on the quay may now rise 15 metres <Citation index={1} source={sources[0]} />, and rooftop plant counts towards the height <Citation index={2} source={sources[1]} />. The brief asks for a reading hall that faces the water <Citation index={3} source={sources[2]} />.</p> }
export const OneSource: S = { render: () => <div className="grid max-w-md gap-4 text-sm">{sources.map((s) => <SourceLink key={s.url} source={s} />)}</div> }
export const Sure: S = { render: () => <div className="grid max-w-md gap-5"><Confidence level="sure" /><Confidence level="likely" check="Depends on the soil report" /><Confidence level="unsure" check="Measure it on site" /></div> }
export const Trace: S = { render: () => <StackTrace onOpen={() => {}} trace={"AssertionError: expected 14.6 to be 16.1\n    at checkHeight (rules/height.ts:9:11)\n    at Object.<anonymous> (rules/height.test.ts:22:5)\n    at run (node_modules/vitest/dist/index.js:310:14)\n    at start (node_modules/vitest/dist/cli.js:88:3)"} /> }

/* ---------------------------------------------------------------- control --- */
export const HowFree: S = { render: function A() { const [v, set] = React.useState<Autonomy>("ask-changes"); return <AutonomyPicker className="max-w-md" value={v} onValueChange={set} /> } }
export const HowFreeShort: S = { render: function A() { const [v, set] = React.useState<Autonomy>("ask-changes"); return <div className="flex max-w-lg flex-wrap items-center gap-2 border border-border p-3"><AutonomySelect value={v} onValueChange={set} /><span className="text-sm text-quiet">for this conversation</span></div> } }
export const MemoryUse: S = { render: () => { const parts = [{ label: "Conversation", tokens: 94000 }, { label: "Drawings", tokens: 61000 }, { label: "Rules", tokens: 16000 }]; return <AgentScope agent={nadia} className="flex w-fit gap-6 border border-border p-4"><ContextMeter used={42000} limit={200000} /><ContextMeter used={171000} limit={200000} parts={parts} onCompact={() => {}} /></AgentScope> } }
export const Levels: S = { render: () => <AgentScope agent={omar} className="dark grid place-items-center overflow-hidden bg-background px-3 py-10"><VoiceLevels levels={Array.from({ length: 32 }, (_, i) => Math.abs(Math.sin(i / 2) * Math.sin(i / 5)))} bars={32} className="h-24" /></AgentScope> }
export const CallBar: S = { render: function V() { const [m, sm] = React.useState(false); const [c, sc] = React.useState(true); return <VoiceBar muted={m} onMutedChange={sm} captions={c} onCaptionsChange={sc} onEnd={() => {}} /> } }
export const Fleet: S = { render: () => <div className="grid max-w-xl gap-4 border border-border p-5"><p className="font-heading text-xl font-semibold">Harbour Library</p><FleetSummary fleet={fleet} /></div> }

/* ----------------------------------------------------------------- charts --- */
export const Numbers: S = { render: () => <div className="grid max-w-3xl grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3"><Metric label="Cost this week" value="$8.10" change={{ text: "12% less than last week", direction: "down", good: true }} /><Metric label="Decisions waiting" value="2" change={{ text: "Same as yesterday", direction: "same" }} /><Metric label="Runs that failed" value="3" change={{ text: "2 more than last week", direction: "up", good: false }} /></div> }
export const Bars: S = { render: () => <AgentScope agent={nadia} className="max-w-lg"><BarList label="Rooms with daylight" items={[{ label: "Terraces", value: 84 }, { label: "Courtyard", value: 78 }, { label: "Towers", value: 61 }, { label: "One slab", value: 42 }]} format={(n) => `${n}%`} max={100} /></AgentScope> }
export const Line: S = { render: () => <AgentScope agent={nadia} className="max-w-2xl"><LineChart label="Cost per day" points={costs} format={(n) => `$${n.toFixed(2)}`} limit={{ value: 2.5, label: "Daily limit" }} height={220} /></AgentScope> }

/* ------------------------------------------------------------------ forms --- */
export const Labels: S = { render: () => <div className="grid max-w-sm gap-5"><div className="grid gap-1.5"><Label htmlFor="l-name">Project name</Label><Input id="l-name" defaultValue="Harbour Library" /></div><Label className="flex items-center gap-2.5"><Checkbox defaultChecked /> Keep it private</Label></div> }
export const Inputs: S = { render: () => <div className="grid max-w-md gap-3"><Input aria-label="Name" placeholder="Name of the project" /><Input aria-label="Client" defaultValue="City of Halden" /><Input aria-label="Email" aria-invalid defaultValue="studio@" /><Input aria-label="Number" disabled defaultValue="Set by the office" /></div> }
export const LongText: S = { render: () => <div className="grid max-w-md gap-1.5"><Label htmlFor="t-ins">Instructions</Label><Textarea id="t-ins" defaultValue={"Test at least five options.\nSay so when one misses the floor area.\nNever go above 15 metres."} /></div> }
export const Ticks: S = { render: function T() { const all = ["Structure", "Daylight", "Fire safety"]; const [on, set] = React.useState(["Structure"]); return <fieldset className="grid max-w-xs gap-3"><legend className="pb-3 font-medium">Send to</legend><Label className="flex items-center gap-2.5 border-b border-border pb-3"><Checkbox checked={on.length === all.length ? true : on.length ? "indeterminate" : false} onCheckedChange={(v) => set(v === true ? all : [])} /> Everyone</Label>{all.map((a) => <Label key={a} className="flex items-center gap-2.5"><Checkbox checked={on.includes(a)} onCheckedChange={(v) => set(v ? [...on, a] : on.filter((x) => x !== a))} /> {a}</Label>)}</fieldset> } }
export const Switches: S = { render: () => <div className="grid max-w-sm divide-y divide-border border-y border-border">{[["Tell me when it is done", true, false], ["Carry on at night", false, false], ["Spend without asking", false, true]].map(([t, on, off]) => <Label key={String(t)} className="flex items-center justify-between gap-3 py-3.5">{t}<Switch defaultChecked={Boolean(on)} disabled={Boolean(off)} /></Label>)}</div> }
export const Radios: S = { render: () => <RadioGroup defaultValue="mm" aria-label="Units" className="max-w-xs gap-3">{[["m", "Metres"], ["mm", "Millimetres"], ["ft", "Feet and inches"]].map(([v, t]) => <Label key={v} className="flex items-center gap-2.5"><RadioItem value={v} /> {t}</Label>)}</RadioGroup> }
export const RadioCards: S = { render: () => <RadioGroup defaultValue="court" aria-label="Option" className="max-w-lg">{options.map((o) => <RadioCard key={o.value} value={o.value} label={o.name} description={o.note} />)}</RadioGroup> }
export const Segments: S = { render: function G() { const [a, set] = React.useState("ask"); const [t, theme] = React.useState("light"); return <div className="grid justify-items-start gap-5"><Segmented label="Permission" value={a} onValueChange={set} options={[{ value: "off", label: "Off" }, { value: "ask", label: "Ask first" }, { value: "allow", label: "Allow" }]} /><Segmented label="Paper" value={t} onValueChange={theme} options={[{ value: "light", label: "White", icon: <Sun /> }, { value: "dark", label: "Black", icon: <Moon /> }]} /></div> } }
export const OneOfMany: S = { render: function M() { const [one, set] = React.useState<string | null>("daylight"); return <div className="grid max-w-sm gap-5"><Field label="Lead consultant">{(c) => <Combobox {...c} label="Lead consultant" items={["Structure", "Daylight", "Fire safety", "Acoustics", "Landscape", "Façade", "Traffic"].map((label) => ({ value: label.toLowerCase(), label }))} value={one} onValueChange={set} />}</Field><Field label="Second opinion">{(c) => <Combobox {...c} label="Second opinion" items={[]} value={null} onValueChange={() => {}} />}</Field></div> } }
export const Several: S = { render: function M() { const [many, set] = React.useState(["structure", "fire safety"]); return <div className="grid max-w-md gap-1.5"><span aria-hidden className="text-sm font-medium">Send to</span><MultiCombobox label="Send to" items={["Structure", "Daylight", "Fire safety", "Acoustics", "Landscape", "Ventilation", "Traffic"].map((label) => ({ value: label.toLowerCase(), label }))} value={many} onValueChange={set} /></div> } }

/* --------------------------------------------------------------- overlays --- */
export const OpenPopover: S = { render: function P() { const pop = useShown(); return <Stage className="grid h-80 justify-items-center pt-10"><Popover {...pop}><PopoverTrigger asChild><Button variant="outline">Sun and shadow</Button></PopoverTrigger><PopoverContent aria-label="Sun and shadow" onOpenAutoFocus={(e) => e.preventDefault()} onInteractOutside={(e) => e.preventDefault()} className="grid w-64 gap-3 text-sm"><Label className="flex items-center justify-between gap-2">Cast shadows <Switch defaultChecked /></Label><Slider label="Hour" defaultValue={[15]} min={6} max={20} formatValue={(v) => `${v}:00`} /><p className="text-quiet">21 March, 15:00</p></PopoverContent></Popover></Stage> } }
export const OpenHoverCard: S = { render: () => <Stage className="grid h-72 justify-items-center pt-12"><p className="text-sm">Checked by <HoverCard open><HoverCardTrigger asChild><a href="#vera" onClick={(e) => e.preventDefault()} className="rounded-sm font-medium underline underline-offset-4">Vera</a></HoverCardTrigger><HoverCardContent className="flex w-72 items-center gap-3"><AgentAvatar agent={vera} size={64} decorative /><span className="grid gap-0.5"><span className="font-medium">Vera</span><span className="text-quiet">Checks the building code. Last ran at 7:30, with two remarks.</span></span></HoverCardContent></HoverCard> this morning</p></Stage> }
export const AskBefore: S = { render: () => <div className="grid max-w-md justify-items-start gap-3"><div className="flex w-full items-center justify-between gap-4 border border-border p-4"><AgentIdentity agent={suki} /><AlertDialog><AlertDialogTrigger asChild><Button variant="destructive"><Trash2 /> Delete</Button></AlertDialogTrigger><AlertDialogContent title="Delete Suki?" description="Her instructions and history go with her. This can't be undone." confirm="Delete Suki" cancel="Keep her" onConfirm={() => {}} /></AlertDialog></div><p className="text-[13px] text-quiet">The button names what it will do, and focus starts on the safe choice.</p></div> }
export const Palette: S = { render: function C() { const [open, set] = React.useState(false); const [did, say] = React.useState(""); return <div className="grid max-w-md justify-items-start gap-3"><Button variant="outline" onClick={() => set(true)}>Search the project <Kbd aria-hidden>J</Kbd></Button><p role="status" className="text-sm text-quiet">{did ? `You chose “${did}”` : "Press the button, or Ctrl and J"}</p><CommandDialog label="Search the project" hotkey="j" open={open} onOpenChange={set} onSelect={say} items={[{ value: "plan", label: "Open the ground floor", group: "Sheets", description: "A-101" }, { value: "section", label: "Open the garden section", group: "Sheets", description: "A-301" }, { value: "massing", label: "Test massing options", group: "Ask an agent", shortcut: "M" }]} /></div> } }

/* ----------------------------------------------------------------- layout --- */
export const Cards: S = { render: () => <div className="grid max-w-3xl gap-4 sm:grid-cols-3">{options.map((o) => <AgentScope key={o.value} agent={nadia}><Card className="tp-aim grid gap-3 p-3"><MassingModel massing={o.massing} label={`${o.name} model`} cells={88} /><div className="grid gap-0.5 px-1 pb-1 text-sm"><span className="font-medium">{o.name}</span><span className="text-quiet">{o.note}</span></div></Card></AgentScope>)}</div> }
export const HowFar: S = { render: function P() { const [n, set] = React.useState(64); return <AgentScope agent={nadia} className="grid max-w-md gap-6"><div className="grid gap-2 text-sm"><span className="flex justify-between"><span className="font-medium">Testing options</span><span className="tabular-nums">{n}%</span></span><Progress label="Testing options" value={n} /></div><div className="grid gap-2 text-sm"><span className="font-medium">Connecting to the model server</span><Progress label="Connecting" /></div><Button variant="outline" size="sm" className="w-fit" onClick={() => set(n >= 100 ? 10 : Math.min(100, n + 18))}>{n >= 100 ? "Start over" : "Go on"}</Button></AgentScope> } }
export const Coming: S = { render: () => <div aria-busy="true" className="grid max-w-md grid-cols-[4rem_minmax(0,1fr)] gap-4"><Skeleton className="size-16" /><div className="grid content-center gap-2.5"><Skeleton className="w-1/2" /><Skeleton className="w-5/6" /></div><Skeleton className="col-span-2 h-32" /></div> }
export const Keys: S = { render: () => <dl className="grid max-w-sm divide-y divide-border border-y border-border text-sm">{[["Search", ["Ctrl", "K"]], ["Select", ["V"]], ["Move the sheet", ["H"]], ["Undo", ["Ctrl", "Z"]]].map(([t, k]) => <div key={String(t)} className="flex items-center justify-between py-2.5"><dt>{t}</dt><dd className="flex gap-1">{(k as string[]).map((x) => <Kbd key={x}>{x}</Kbd>)}</dd></div>)}</dl> }
export const Lines: S = { render: () => <div className="grid max-w-md gap-4 text-sm"><p>Ground floor</p><Separator /><p>First floor</p><div className="flex h-5 items-center gap-4"><span>6,240 m²</span><Separator orientation="vertical" /><span>14.6 m</span><Separator orientation="vertical" /><span>78% daylight</span></div></div> }
export const Native: S = { render: () => <ScrollRegion label="Ground floor, enlarged" className="h-80 max-w-xl border border-border"><div className="w-[58rem] bg-white p-6"><PlanDrawing /></div></ScrollRegion> }

/* ----------------------------------------------------------------- motion --- */
export const TwoIcons: S = { render: function M() { const [on, set] = React.useState(false); return <Button size="icon" variant="outline" className="size-24 [&_svg]:size-9!" aria-label={on ? "Use white paper" : "Use black paper"} onClick={() => set(!on)}><Swap on={on}>{[<Moon key="a" />, <Sun key="b" />]}</Swap></Button> } }
export const Rolling: S = { render: function M() { const w = ["Reading 14 sheets", "Testing 6 of 9", "Writing the comparison", "Done"]; const [i, set] = React.useState(0); return <div className="grid justify-items-start gap-4"><p className="font-heading text-3xl font-semibold"><Roll>{w[i]}</Roll></p><Button variant="outline" size="sm" onClick={() => set((i + 1) % w.length)}>Next</Button></div> } }
export const Newcomers: S = { render: function M() { const t = ["Sections are drawn", "Two remarks on A-101", "Letters are sent", "Daylight study is ready"]; const [n, set] = React.useState(2); return <div className="grid w-full max-w-sm gap-3"><ul role="list" className="grid min-h-48 content-start gap-2"><Arrivals>{t.slice(0, n).map((x) => <Newcomer key={x}>{x}</Newcomer>)}</Arrivals></ul><Button variant="outline" size="sm" className="w-fit" onClick={() => set(n >= 4 ? 2 : n + 1)}>{n >= 4 ? "Start over" : "Something new"}</Button></div> } }
import { useArrival } from "@/components/troupe/arrivals"
function Newcomer({ children }: { children: string }) { const a = useArrival(); return <li className={`${a} flex items-center gap-2.5 bg-muted px-4 py-2.5 text-sm`}><Info aria-hidden className="size-4 text-quiet" />{children}</li> }
export const Loading: S = { render: function L() { const [on, set] = React.useState(false); return <div className="flex flex-wrap items-center gap-3"><Button loading={on} onClick={() => (set(true), setTimeout(() => set(false), 2200))}><Send /> Send 3 letters</Button><Button variant="outline" loading>Connecting</Button><Badge variant="outline">Keeps its width and its focus</Badge></div> } }
export const FieldStates: S = { render: function F() { const [v, set] = React.useState("studio@"); const bad = !/^\S+@\S+\.\S+$/.test(v); return <div className="grid max-w-sm gap-5"><Field label="Agent name" hint="People will use it to address the agent.">{(c) => <Input {...c} defaultValue="Nadia" />}</Field><Field label="Email" error={bad ? "Add the part after the @, such as halden.example." : undefined}>{(c) => <Input {...c} type="email" value={v} onChange={(e) => set(e.target.value)} />}</Field></div> } }
