import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AgentMessage } from "@/components/troupe/agent-message"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Artwork, artworkToSvg } from "@/components/troupe/artwork"
import { Button } from "@/components/troupe/button"
import { DataProfile, type DataRow } from "@/components/troupe/data-profile"
import { DataView } from "@/components/troupe/data-view"
import { Diagram } from "@/components/troupe/diagram"
import { DocumentPreview, type DocumentPage } from "@/components/troupe/document-preview"
import { EventCard, type EventAnswer } from "@/components/troupe/event-card"
import { FileCard } from "@/components/troupe/file-card"
import { Formula } from "@/components/troupe/formula"
import { FormulaSteps } from "@/components/troupe/formula-steps"
import { LinkCard } from "@/components/troupe/link-card"
import { MailDraft, type MailDraftValue } from "@/components/troupe/mail-draft"
import { PhotoGroup, type GroupedPhoto } from "@/components/troupe/photo-group"
import { QuotedMessage } from "@/components/troupe/quoted-message"
import { RichResponse } from "@/components/troupe/rich-response"
import { SheetPreview, type SheetTab } from "@/components/troupe/sheet-preview"
import { UserMessage } from "@/components/troupe/user-message"
import { bruno, nadia, omar, pixel, suki, vera } from "./cast"
import { PlanDrawing } from "./project"

const meta = { title: "Inside a reply" } satisfies Meta
export default meta
type S = StoryObj

const FLOW = `flowchart LR
  brief[Brief] --> draw[Nadia draws]
  draw --> check{Under 15 m?}
  check -->|No| draw
  check -->|Yes| code[Vera checks the code]
  code --> send([Omar sends it])`
const TALK = `sequenceDiagram
  participant L as Lena
  participant N as Nadia
  participant V as Vera
  L->>N: Nine options, please
  N->>V: Check these against the code
  activate V
  V-->>N: Stair 2 is 10 cm too narrow
  deactivate V
  Note over N: Moves the west wall
  N-->>L: Three options that work`
const WEEKS = `gantt
  title Permit drawings
  dateFormat YYYY-MM-DD
  axisFormat %d %b
  section Drawings
  Plans       :done, a1, 2026-12-14, 9d
  Sections    :active, a2, after a1, 8d
  section Checks
  Building code :b1, after a2, 5d
  Fire safety   :b2, after b1, 4d`
export const Flow: S = { name: "How something works", render: () => <AgentScope agent={nadia} className="w-full"><Diagram title="From brief to letter" code={FLOW} /></AgentScope> }
export const Talk: S = { name: "Who said what to whom", render: () => <AgentScope agent={vera} className="w-full max-w-3xl"><Diagram title="One morning" code={TALK} /></AgentScope> }
export const Weeks: S = { name: "What takes how long", render: () => <AgentScope agent={pixel} className="w-full"><Diagram title="Permit drawings" code={WEEKS} /></AgentScope> }
export const Wrong: S = { name: "Half of it is missing", render: () => <AgentScope agent={vera} className="w-full max-w-2xl"><Diagram title="From brief to letter" code={"flowchart LR\n  brief --> "} /></AgentScope> }

export const Line: S = { name: "On a line of its own", render: () => <AgentScope agent={vera} className="grid w-full max-w-2xl gap-4"><Formula display number="3.1">{String.raw`b = \frac{n}{100} \cdot 0.6 + 2 \cdot 0.06 = \frac{180}{100} \cdot 0.6 + 0.12 = 1.20\ \text{m}`}</Formula><p>Here <Formula>{"n"}</Formula> is the number of people, and <Formula>{"b"}</Formula> the width between the handrails.</p></AgentScope> }
export const Harder: S = { name: "Something harder", render: () => <Formula display className="w-full max-w-2xl">{String.raw`E_{\text{hall}} = \int_{8}^{18} \sum_{i=1}^{12} A_i \, \tau_i \cos\theta_i(t) \; I(t) \, \mathrm{d}t \quad\text{with}\quad \cos\theta_i = \begin{pmatrix} \sin\alpha \\ \cos\alpha \end{pmatrix} \cdot \mathbf{n}_i`}</Formula> }
export const Mistake: S = { name: "With a mistake in it", render: () => <Formula display>{String.raw`\frac{180}{100`}</Formula> }
const stair = [{ tex: String.raw`n = 180`, why: "People on this floor, from the room list" }, { tex: String.raw`b_0 = \frac{n}{100} \cdot 0.60\ \text{m} = 1.08\ \text{m}`, why: "0.60 m for every 100 people" }, { tex: String.raw`b = b_0 + 2 \cdot 0.06\ \text{m}`, why: "A handrail on each side" }, { tex: String.raw`b = 1.20\ \text{m}`, why: "Now it is 1.10 m. The wall moves by 10 cm." }]
export const Working: S = { name: "Line by line", render: () => <AgentScope agent={vera} className="w-full max-w-3xl"><FormulaSteps title="How wide stair 2 has to be" steps={stair} /></AgentScope> }
export const Pace: S = { name: "At your own pace", render: () => <AgentScope agent={vera} className="w-full max-w-3xl"><FormulaSteps title="How wide stair 2 has to be" oneByOne steps={stair} /></AgentScope> }

const art = (kind: Parameters<typeof artworkToSvg>[0], tone: string, ratio: number, seed = "Harbour") => `data:image/svg+xml;utf8,${encodeURIComponent(artworkToSvg(kind, { seed, tone, ratio, cells: 150 }))}`
const photos: GroupedPhoto[] = [
  { id: "1", title: "The quay at sunset", note: "October", ratio: 1.6, src: art("sun", "signal", 1.6) },
  { id: "2", title: "Arches of the old market", note: "October", ratio: 0.8, src: art("arches", "ochre", 0.8) },
  { id: "3", title: "Swell in the basin", note: "November", ratio: 1.33, src: art("waves", "glass", 1.33) },
  { id: "4", title: "Survey of the hill", note: "Drawn by Suki", ratio: 1, src: art("contours", "verdigris", 1) },
  { id: "5", title: "Tiles in the ferry hall", note: "November", ratio: 1.5, src: art("tiles", "iris", 1.5) },
  { id: "6", title: "The town from the water", note: "November", ratio: 1.33, src: art("city", "cobalt", 1.33) },
  { id: "7", title: "Quarry, north side", ratio: 1.5, src: art("terrain", "timber", 1.5) },
  { id: "8", title: "Awning", ratio: 1, src: art("weave", "rose", 1) },
]
export const Photos: S = { name: "Six as one", render: () => <PhotoGroup label="The site, October and November" photos={photos.slice(0, 6)} combine className="w-full max-w-2xl" /> }
export const PhotosMore: S = { name: "And how many more", render: () => <PhotoGroup label="All of the site" photos={photos} most={5} className="w-full max-w-xl" /> }
export const PhotosLead: S = { name: "One before the rest", render: () => <PhotoGroup label="The quay" photos={photos.slice(0, 4)} layout="lead" className="w-full max-w-2xl" /> }
export const PhotosStrip: S = { name: "In a strip", render: () => <PhotoGroup label="A walk round the site" photos={photos} layout="strip" className="w-full max-w-3xl" /> }

const m2 = (n: number) => `${n.toLocaleString("en")} m²`
const areas: SheetTab[] = [
  { name: "Areas", formats: { 2: m2, 3: m2, 4: (n) => `${n > 0 ? "+" : ""}${Math.round(n * 100)}%` }, rows: [
    ["Room", "Floor", "Brief", "Drawn", "Difference"],
    ...([["Reading hall", 0, 1200, 1184], ["Children's library", 0, 420, 431], ["Quiet rooms", 1, 360, 352], ["Event hall", 0, 350, 368], ["Workshops", 1, 240, 240], ["Café", 0, 180, 176], ["Staff rooms", 2, 150, 158], ["Foyer", 0, 130, 142], ["Store", -1, 90, 88]] as const).map(([a, b, c, d], i) => [a, b, c, d, { value: d / c - 1, formula: `=D${i + 2}/C${i + 2}-1` }]),
    [{ value: "Together", strong: true }, null, { value: 3120, formula: "=SUM(C2:C10)", strong: true }, { value: 3139, formula: "=SUM(D2:D10)", strong: true }, { value: 3139 / 3120 - 1, formula: "=D11/C11-1", strong: true }],
  ] },
  { name: "Cost", formats: { 1: (n) => `€${n.toLocaleString("en")}`, 2: (n) => `€${n.toLocaleString("en")}` }, rows: [["Part", "Per m²", "All of it"], ["Structure", 820, { value: 2573980, formula: "=B2*3139" }], ["Facade", 610, { value: 1914790, formula: "=B3*3139" }], ["Inside", 940, { value: 2950660, formula: "=B4*3139" }], [{ value: "Together", strong: true }, { value: 2370, formula: "=SUM(B2:B4)", strong: true }, { value: 7439430, formula: "=SUM(C2:C4)", strong: true }]] },
]
export const Sheet: S = { name: "Areas and costs", render: () => <AgentScope agent={bruno} className="w-full max-w-3xl"><SheetPreview name="Harbour Library.xlsx" sheets={areas} onOpen={() => {}} /></AgentScope> }

const page = (title: string, body: React.ReactNode, n: number) => <div className="flex h-full flex-col p-16 text-[17px] leading-relaxed"><p className="flex justify-between border-b-2 border-[#0e0e0d] pb-3 text-sm"><span>Harbour Library</span><span>{n}</span></p><h4 className="pt-10 pb-6 font-heading text-5xl leading-none font-semibold">{title}</h4><div className="grid gap-5">{body}</div></div>
const report: DocumentPage[] = [
  { id: "1", title: "Cover", content: <div className="flex h-full flex-col bg-[#0e0e0d] text-[#f3f1ec]"><div className="flex-1"><Artwork kind="arches" seed="Harbour" tone="signal" ratio={0.95} cells={200} /></div><div className="p-14"><p className="font-heading text-7xl leading-[0.95] font-semibold">Harbour Library</p><p className="pt-5 text-2xl">Report on nine options</p></div></div> },
  { id: "2", title: "What we were asked", content: page("What we were asked", <><p>A library of 3,120 m² on a quay from 1911, with a reading garden that has sun in winter.</p><p>No part of it may rise above 15 m, plant included. Stairs for more than 150 people have to be 1.20 m wide.</p><p>The council wants to see three options by the 8th of January.</p></>, 2) },
  { id: "3", title: "The plan", content: page("The plan", <><PlanDrawing fixed /><p>All rooms look at the garden. The two stairs stand in the corners, so the hall stays free of columns.</p></>, 3) },
  { id: "4", title: "Light", content: page("Light", <><Artwork kind="sun" seed="Harbour" tone="signal" ratio={1.5} cells={200} /><p>On the 21st of December the garden has sun from 10:40 to 13:10. That is 40 minutes more than the brief asks for.</p></>, 4) },
]
export const Report: S = { name: "A report", render: () => <DocumentPreview name="Nine options.pdf" pages={report} onDownload={() => {}} className="w-full max-w-2xl" /> }
export const Slides: S = { name: "Slides", render: () => <DocumentPreview name="For the council.pptx" ratio={16 / 9} className="w-full max-w-3xl" pages={([["Nine options, three to choose from", "city", "cobalt"], ["Courtyard", "arches", "signal"], ["Terraces", "terrain", "ochre"], ["Pavilions", "tiles", "verdigris"]] as const).map(([title, kind, tone], i) => ({ id: `${i}`, title, content: <div className="grid h-full grid-cols-2 bg-[#0e0e0d] text-[#f3f1ec]"><p className="self-end p-10 font-heading text-6xl leading-none font-semibold">{title}</p><Artwork kind={kind} seed={title} tone={tone} ratio={400 / 450} cells={130} className="h-full" /></div> }))} /> }

const reply = { project: { id: "HB-2291", name: "Harbour Library", floors: 3, approved: false }, rooms: [{ name: "Reading hall", area: 1184, people: 180, doors: ["D1", "D2"] }, { name: "Children's library", area: 431, people: 60, doors: ["D3"] }], checks: { stairs: { width: 1.1, needed: 1.2, ok: false }, height: { value: 14.6, limit: 15, ok: true } }, checkedAt: "2026-12-29T09:12:00Z", reviewer: null }
export const Json: S = { name: "What a tool gave back", render: () => <AgentScope agent={vera} className="w-full max-w-2xl"><DataView label="Answer of the code check" data={reply} open={2} /></AgentScope> }

const survey: DataRow[] = Array.from({ length: 48 }, (_, i) => ({ room: `R${i + 1}`, area: Math.round(24 + 60 * Math.abs(Math.sin(i * 1.7)) ** 2 + (i % 9 === 0 ? 120 : 0)), daylight: i % 11 === 3 ? null : +(1.2 + 3.4 * Math.abs(Math.sin(i * 0.9 + 1))).toFixed(1), use: ["Reading", "Reading", "Work", "Public", "Reading", "Store"][i % 6], floor: ["Ground", "First", "First", "Second"][i % 4], accessible: i % 5 !== 0 }))
export const Profile: S = { name: "Before anybody reads it", render: () => <AgentScope agent={suki} className="w-full"><DataProfile label="Survey of 48 rooms" rows={survey} columns={["area", "daylight", "use", "floor", "accessible"]} names={{ area: "Area, m²", daylight: "Daylight, %", use: "Use", floor: "Floor", accessible: "Step-free" }} /></AgentScope> }

export const Links: S = { name: "Two pages", render: () => <div className="grid w-full max-w-xl gap-3"><LinkCard href="https://example.com/quay-1911" title="How the quay of 1911 was built" description="Timber piles under a granite edge, with drawings from the harbour archive." picture={<Artwork kind="waves" seed="Quay" tone="glass" ratio={1.4} />} /><LinkCard href="https://example.com/stairs" title="Stairs in public buildings, 2026" description="Width, handrails and landings, with examples." /></div> }
export const LinkTall: S = { name: "With a large picture", render: () => <LinkCard layout="above" className="w-full max-w-sm" href="https://example.com/light" title="Winter light in northern libraries" description="Twelve reading rooms, measured on the shortest day of the year." picture={<Artwork kind="sun" seed="North" tone="rose" ratio={16 / 9} />} /> }

export const Meeting: S = { name: "A time that fits everybody", render: function R() { const [a, set] = React.useState<EventAnswer | null>(null); return <AgentScope agent={omar} className="grid w-full max-w-lg gap-3"><EventCard title="Nine options, first look" start="2027-01-08T14:00" end="2027-01-08T15:00" place="Quay 4, model room" people={["Lena Brandt", "Tom Reyes"]} conflict="Site visit, until 14:30" answer={a} onAnswer={set} />{a && <Button size="sm" variant="ghost" className="justify-self-start" onClick={() => set(null)}>Answer again</Button>}</AgentScope> } }

const long = "Dear Lena,\n\nthe east stair is 1.10 m wide and has to be 1.20 m for 180 people. We can move the west wall by 10 cm, if the beam above it allows that.\n\nCould you check the beam on axis C by Thursday?\n\nBest,\nMara"
export const Letter: S = { name: "Ready to send", render: function R() {
  const [v, set] = React.useState<MailDraftValue>({ to: "Lena Brandt", subject: "Stair 2, width", body: long })
  const [sent, setSent] = React.useState<string>()
  const [busy, setBusy] = React.useState(false)
  const words: Record<string, string> = { Shorter: "Dear Lena,\n\nstair 2 has to be 10 cm wider. Can the beam on axis C take a wall that moves by 10 cm?\n\nI need to know by Thursday.\n\nMara", "As it was": long }
  return <AgentScope agent={omar} className="w-full max-w-xl"><MailDraft value={v} onValueChange={set} files={["A-301 Stair 2.pdf"]} rewrites={["Shorter", "As it was"]} onRewrite={(how) => { setBusy(true); setTimeout(() => (set({ ...v, body: words[how] }), setBusy(false)), 700) }} busy={busy} onSend={() => setSent("9:41")} sent={sent} onUndo={() => setSent(undefined)} /></AgentScope>
} }

export const Quote: S = { name: "Above an answer", render: () => <AgentScope agent={vera} className="grid w-full max-w-xl gap-3"><QuotedMessage agent={vera} text="Stair 2 is 1.10 m wide between the handrails. For 180 people it has to be 1.20 m, so it does not meet the code yet." onJump={() => {}} /><UserMessage>Can we move the west wall instead?</UserMessage></AgentScope> }

export const Files: S = { name: "What was made", render: () => (
  <div className="grid w-full max-w-3xl gap-3 sm:grid-cols-2">
    <FileCard name="Areas.xlsx" facts={["18 KB", "2 sheets"]} note="Every room, against the brief" inside={{ rows: areas[0].rows.map((r) => r.map((c) => (c && typeof c === "object" ? (c.value ?? "") : typeof c === "boolean" ? "" : (c ?? "")))) }} onOpen={() => {}} onDownload={() => {}} />
    <FileCard name="Nine options.pdf" facts={["4.2 MB", "24 pages"]} note="For the council" inside={{ content: <Artwork kind="arches" seed="Harbour" tone="signal" ratio={0.75} cells={60} /> }} onOpen={() => {}} onDownload={() => {}} />
    <FileCard name="Letter to Lena.docx" facts={["12 KB"]} inside={{ lines: long.split("\n").filter(Boolean) }} onOpen={() => {}} />
    <FileCard name="Model.ifc" facts={["88 MB"]} note="Too large to look into here" onDownload={() => {}} />
  </div>
) }

const REPLY = `Yes, but the east stair has to be **10 cm wider**. For $n = 180$ people the code asks for

$$
b = \\frac{180}{100} \\cdot 0.6 + 0.12 = 1.20\\ \\text{m}
$$

This is what happens next:

\`\`\`mermaid
flowchart LR
  a[Move the west wall] --> b{Beam on axis C}
  b -->|Holds| c[Draw sheet A-301]
  b -->|Too weak| d[Ask Lena]
\`\`\`

It costs about $4,200, and one room gets smaller:

\`\`\`csv
Room,Before,After
Workshop,240,236
Stair 2,18.4,20.1
Corridor,64,64
\`\`\`

\`\`\`chart
{ "label": "Width in metres", "data": [{ "label": "Now", "value": 1.1 }, { "label": "Needed", "value": 1.2 }, { "label": "New", "value": 1.22 }] }
\`\`\`
`
export const Whole: S = { name: "All of it in one reply", render: function R() {
  const [n, set] = React.useState(REPLY.length)
  const busy = n < REPLY.length
  React.useEffect(() => { if (!busy) return; const t = setTimeout(() => set((v) => Math.min(REPLY.length, v + 9)), 30); return () => clearTimeout(t) }, [n, busy])
  return <AgentScope agent={vera} className="grid w-full max-w-2xl gap-4"><AgentMessage agent={vera} state={busy ? "speaking" : "idle"}><RichResponse streaming={busy}>{REPLY.slice(0, n)}</RichResponse></AgentMessage><Button variant="outline" size="sm" className="justify-self-start" aria-disabled={busy} onClick={() => !busy && set(1)}>Say it again</Button></AgentScope>
} }
