import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import type { Agent } from "@/lib/troupe/agent"
import { isStill } from "@/hooks/troupe/use-steps"
import { AgentBrowser } from "@/components/troupe/agent-browser"
import { AgentCouncil, type CouncilRound } from "@/components/troupe/agent-council"
import { Button } from "@/components/troupe/button"
import { Field } from "@/components/troupe/field"
import { FilledForm, type FilledField } from "@/components/troupe/filled-form"
import { Input } from "@/components/troupe/input"
import { LiveAnswer } from "@/components/troupe/live-answer"
import { MarginCompanion, type MarginNote } from "@/components/troupe/margin-companion"
import { MassingModel } from "@/components/troupe/massing-model"
import { Metric } from "@/components/troupe/metric"
import { NoteWall, type WallNote } from "@/components/troupe/note-wall"
import { QuickAsk } from "@/components/troupe/quick-ask"
import { RadioCard } from "@/components/troupe/radio-card"
import { RadioGroup } from "@/components/troupe/radio-group"
import { Segmented } from "@/components/troupe/segmented"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/troupe/table"
import { type TaughtStep, TeachRecorder } from "@/components/troupe/teach-recorder"
import { bruno, nadia, omar, pixel, suki, vera } from "./cast"
import { Pinned } from "./shown"

/** Ways of working with an agent that are not a chat. Each one is a component of its own. */
const meta: Meta = { title: "Agent experiences", parameters: { layout: "fullscreen" } }
export default meta
type S = StoryObj

const Page = ({ children, wide }: { children: React.ReactNode; wide?: boolean }) => <div className="grid min-h-dvh grid-cols-[minmax(0,1fr)] content-center bg-background px-5 py-8 text-foreground sm:px-10 sm:py-12"><div className={wide ? "mx-auto w-full max-w-6xl" : "mx-auto w-full max-w-5xl"}>{children}</div></div>
/** Things that happen by themselves in a sample. In a picture, or with less motion, they have already happened. */
function useScript(length: number, pace: number, on = true) {
  const pinned = React.useContext(Pinned)
  const [n, set] = React.useState(pinned ? length : 0)
  React.useEffect(() => {
    if (!on || n >= length) return
    if (pinned || isStill()) return set(length)
    const t = setTimeout(() => set(n + 1), n ? pace : 500)
    return () => clearTimeout(t)
  }, [n, length, pace, on, pinned])
  return [n, set] as const
}

/* -------------------------------------------------------------- reading along --- */

const TEXT = [
  { id: "p1", text: "The library stands on the quay where the old customs shed was. It gives the harbour a front door again, and the town a room to read in." },
  { id: "p2", text: "The building is 17.6 metres high. A courtyard in the middle brings daylight to every floor, and it keeps the wind out on most days of the year." },
  { id: "p3", text: "In order to be able to facilitate access for all user groups, the ground floor is without steps throughout. Doors to the water open on both sides." },
]
const NOTES: MarginNote[] = [
  { id: "n1", paragraph: "p2", about: "17.6 metres high", by: vera, text: "The limit is 15 metres since March. The model says 14.6.", instead: "14.6 metres high" },
  { id: "n2", paragraph: "p2", about: "on most days of the year", by: suki, text: "I tested this. 212 days, so “most” is right." },
  { id: "n3", paragraph: "p3", about: "In order to be able to facilitate access for all user groups, the ground floor is without steps throughout.", by: omar, text: "This can be said with half the words.", instead: "Everyone can get in: the ground floor has no steps." },
]
export const MarginPage: S = { name: "Beside your text", render: function R() {
  const [notes, set] = React.useState(NOTES)
  const [n] = useScript(3, 1400)
  return <Page wide><MarginCompanion title="A library on the quay" paragraphs={TEXT} notes={notes.slice(0, n)} reading={n < 3 ? [vera, suki, omar][n] : undefined} onDecide={(id, decision) => set(notes.map((x) => (x.id === id ? { ...x, decision } : x)))} /></Page>
} }

/* ------------------------------------------------------------- using a website --- */

const VISIT = ["Open the calendar", "Choose the model room", "Choose Thursday", "Write who it is for", "Look it over with you"]
export const BrowserPage: S = { name: "Hands on a website", render: function R() {
  const [hands, give] = React.useState<"agent" | "you">("agent")
  const [n, set] = useScript(4, 1500, hands === "agent")
  const [own, write] = React.useState<{ room?: string; day?: string; who?: string }>({})
  const page = React.useRef<HTMLDivElement>(null)
  const [at, point] = React.useState<[number, number]>(n ? [32, 91] : [12, 12])
  const who = "Lena Brandt, structure"
  const room = own.room ?? (n > 1 ? "model" : "")
  const day = own.day ?? (n > 2 ? "thu" : "mon")
  const name = own.who ?? (n > 3 ? who : "")
  React.useLayoutEffect(() => {
    const box = page.current
    const el = box?.querySelector(`[data-spot="${n}"]`)
    if (!box || !el) return
    const [b, r] = [box.getBoundingClientRect(), el.getBoundingClientRect()]
    point([((r.left - b.left + Math.min(r.width * 0.5, 150)) / b.width) * 100, ((r.top - b.top + r.height * 0.6) / b.height) * 100])
  }, [n])
  return (
    <Page wide>
      <AgentBrowser agent={omar} state={n > 3 ? "waiting" : "working"} title="Book a room for Thursday" address="rooms.halden.example/new" at={at} doing={["Reading", "Choosing", "Choosing", "Writing", "Your turn"][n]} hands={hands} onHandsChange={give}
        steps={VISIT.map((title, i) => ({ id: title, title, state: i < n ? "done" : i === n ? "now" : "todo" }))}
      >
        <div ref={page} className="grid gap-6 bg-background p-6 text-foreground sm:p-8">
          <h3 data-spot="0" className="font-heading text-2xl font-semibold">Book a room</h3>
          <div data-spot="1"><RadioGroup aria-label="Room" value={room} onValueChange={(v) => write({ ...own, room: v })} className="grid gap-2 sm:grid-cols-2"><RadioCard value="model" label="Model room" description="8 people, a large table" /><RadioCard value="quay" label="Quay room" description="4 people, a view" /></RadioGroup></div>
          <div data-spot="2" className="justify-self-start"><Segmented label="Day" value={day} onValueChange={(v) => write({ ...own, day: v })} options={[["mon", "Mon"], ["tue", "Tue"], ["wed", "Wed"], ["thu", "Thu"], ["fri", "Fri"]].map(([value, label]) => ({ value, label }))} /></div>
          <div data-spot="3"><Field label="Who is it for?">{(c) => <Input {...c} value={name} onChange={(e) => write({ ...own, who: e.target.value })} />}</Field></div>
          <div data-spot="4" className="justify-self-start"><Button onClick={() => (write({}), set(0), give("agent"))}>Book the model room</Button></div>
        </div>
      </AgentBrowser>
    </Page>
  )
} }

/* ------------------------------------------------------------------ a council --- */

const WAYS = [{ id: "court", label: "Courtyard" }, { id: "terraces", label: "Terraces" }, { id: "towers", label: "Towers" }]
const ROUNDS: CouncilRound[] = [
  { id: "1", title: "On their own", votes: [
    { agent: nadia, for: "court", why: "It holds the whole brief and stays under the limit." },
    { agent: suki, for: "terraces", why: "84% of the rooms get daylight. That is the most." },
    { agent: bruno, for: "terraces", why: "The cheapest roof of the three." },
    { agent: vera, why: "Two ways out are missing in all of them." },
  ] },
  { id: "2", title: "After hearing each other", votes: [
    { agent: nadia, for: "court", why: "With one more stair it meets the code as well." },
    { agent: bruno, for: "court", why: "150 m² too little costs more than any roof.", moved: true },
    { agent: vera, for: "court", why: "The only one with room for a second stair.", moved: true },
    { agent: suki, for: "terraces", why: "I still want the light. 78% is good, not best." },
  ], said: [
    { id: "s1", by: nadia, to: bruno, text: "Your terraces lose 150 m². The client would have to rent that somewhere." },
    { id: "s2", by: vera, to: nadia, text: "Put a stair in the north corner and I have nothing against it." },
    { id: "s3", by: suki, to: vera, text: "Then the north corner goes dark. Write that down, please." },
  ] },
]
export const CouncilPage: S = { name: "Let them disagree", render: function R() {
  const [round, set] = React.useState("1")
  const [chosen, choose] = React.useState<string | null>(null)
  return <Page wide><AgentCouncil question="Which scheme goes to the client?" options={WAYS} rounds={ROUNDS} value={round} onValueChange={set} decision={chosen} onDecide={choose} /></Page>
} }

/* ---------------------------------------------------- an answer that can be turned --- */

const FIRST = { height: 14.6, court: 22 }
/** How large a courtyard of this many metres is, for the drawing. */
const shape = (height: number, court: number) => (x: number, y: number) => (Math.abs(x) < 0.84 && Math.abs(y) < 0.7 && !(Math.abs(x) < court / 58 && Math.abs(y) < court / 68) ? height / 26 : 0)
export const TurnPage: S = { name: "An answer you can turn", render: function R() {
  const [v, set] = React.useState<Record<string, number>>(FIRST)
  const floors = Math.floor(v.height / 3.5)
  const area = Math.round((58 * 48 - v.court * v.court) * floors * 0.83)
  const light = Math.min(96, Math.round(38 + v.court * 1.85))
  const model = React.useMemo(() => shape(v.height, v.court), [v.height, v.court])
  return (
    <Page wide>
      <LiveAnswer agent={nadia} question="How much fits on the quay?" text="With a roof at {height} and a courtyard {court} wide there is room for {=floors}. That is {=area} of floor, and {=light} of the rooms get daylight." values={v} onValuesChange={set} first={FIRST} onKeep={() => {}}
        numbers={[{ id: "height", label: "Height", min: 7, max: 18, step: 0.1, format: (n) => `${n.toFixed(1)} m` }, { id: "court", label: "Courtyard", min: 8, max: 32, format: (n) => `${n} m` }]}
        results={{ floors: `${floors} floors`, area: `${area.toLocaleString("en")} m²`, light: `${light}%` }}
      >
        <div className="grid gap-5"><MassingModel massing={model} label={`${floors} floors round a courtyard of ${v.court} metres`} cells={140} hour={15} /><div className="grid grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-4"><Metric label="Under the limit" value={v.height > 15 ? "No" : `${(15 - v.height).toFixed(1)} m`} /><Metric label="Asked for" value="6,200 m²" /><Metric label="Still missing" value={area >= 6200 ? "Nothing" : `${(6200 - area).toLocaleString("en")} m²`} /></div></div>
      </LiveAnswer>
    </Page>
  )
} }

/* --------------------------------------------------------------- show it once --- */

const SEEN: TaughtStep[] = [{ id: "a", how: "choose", title: "Chose the paper", value: "A1" }, { id: "b", how: "choose", title: "Chose the scale", value: "1:100" }, { id: "c", how: "type", title: "Wrote the title", value: "Ground floor" }, { id: "d", how: "press", title: "Pressed “Make the sheet”" }]
export const TeachPage: S = { name: "Show it once", render: function R() {
  const pinned = React.useContext(Pinned)
  const [stage, go] = React.useState<React.ComponentProps<typeof TeachRecorder>["stage"]>(pinned ? "review" : "ready")
  const [steps, set] = React.useState<TaughtStep[]>(pinned ? SEEN.map((s) => ({ ...s, asks: s.id === "c" })) : [])
  const [paper, setPaper] = React.useState("A3")
  const [scale, setScale] = React.useState("1:200")
  const [title, setTitle] = React.useState("")
  const [name, rename] = React.useState("Make a sheet")
  // The same thing done twice is one step, with the last value.
  const saw = (s: TaughtStep) => set((all) => (all.some((x) => x.id === s.id) ? all.map((x) => (x.id === s.id ? s : x)) : [...all, s]))
  const row = "grid gap-2"
  return (
    <Page wide>
      <TeachRecorder agent={pixel} stage={stage} steps={steps} name={name} onNameChange={rename} onSave={() => go("learned")} onStop={() => steps.length && go("review")} onStart={() => (set([]), setPaper("A3"), setScale("1:200"), setTitle(""), go("watching"))} onAsksChange={(id, asks) => set(steps.map((s) => (s.id === id ? { ...s, asks } : s)))}>
        <div className="grid gap-6 p-6 sm:p-8">
          <h3 className="font-heading text-xl font-semibold">New sheet</h3>
          <div className={row}><span aria-hidden className="font-medium">Paper</span><Segmented label="Paper" value={paper} onValueChange={(v) => (setPaper(v), saw({ id: "a", how: "choose", title: "Chose the paper", value: v }))} options={["A3", "A1", "A0"].map((v) => ({ value: v, label: v }))} className="justify-self-start" /></div>
          <div className={row}><span aria-hidden className="font-medium">Scale</span><Segmented label="Scale" value={scale} onValueChange={(v) => (setScale(v), saw({ id: "b", how: "choose", title: "Chose the scale", value: v }))} options={["1:50", "1:100", "1:200"].map((v) => ({ value: v, label: v }))} className="justify-self-start" /></div>
          <Field label="Title">{(c) => <Input {...c} value={title} onChange={(e) => setTitle(e.target.value)} onBlur={() => title.trim() && saw({ id: "c", how: "type", title: "Wrote the title", value: title.trim() })} />}</Field>
          <Button className="justify-self-start" onClick={() => saw({ id: "d", how: "press", title: "Pressed “Make the sheet”" })}>Make the sheet</Button>
        </div>
      </TeachRecorder>
    </Page>
  )
} }

/* --------------------------------------------------------- it fills in the form --- */

const KNOWN: FilledField[] = [
  { id: "project", label: "Project", value: "Harbour Library", from: { title: "Client brief, page 1", quote: "The Harbour Library replaces the customs shed on the east quay." } },
  { id: "plot", label: "Plot", value: "East quay 7", from: { title: "City map", quote: "East quay 7, 3,480 m²" } },
  { id: "height", label: "Height", value: "14.6 m", from: { title: "Model, today 14:12", quote: "Highest point of the roof: +14.60" } },
  { id: "start", label: "Work begins", value: "2 March 2027", from: { title: "Letter from the client", quote: "We hope to begin on 2 March, at the latest on 9 March." }, doubt: "The letter has two dates" },
  { id: "engineer", label: "Engineer", value: "Lena Brandt", from: { title: "Letter of 4 December", quote: "Lena Brandt will be your contact for the structure." } },
  { id: "phone", label: "Phone during the work", value: "" },
  { id: "about", label: "What is built", value: "A public library with a reading hall, a café and an event hall, on four floors round a courtyard.", long: true, from: { title: "Client brief, page 2", quote: "Reading hall, café, event hall, children's library" } },
]
export const FormPage: S = { name: "It fills in the form", render: function R() {
  const [n] = useScript(KNOWN.length, 480)
  const [own, set] = React.useState<Record<string, Partial<FilledField>>>({})
  const [sent, send] = React.useState(false)
  const fields = KNOWN.map((f, i) => ({ ...f, value: i < n ? f.value : "", ...own[f.id] }))
  return <Page><FilledForm title={sent ? "Sent to the city" : "Request for a building permit"} agent={bruno} fields={fields} filling={n < KNOWN.length} onValueChange={(id, value) => set({ ...own, [id]: { value, checked: !!value, doubt: undefined } })} onCheck={(id) => set({ ...own, [id]: { ...own[id], checked: true, doubt: undefined } })} onSubmit={() => send(true)} submitLabel="Send to the city" /></Page>
} }

/* ------------------------------------------------------------- one line, anywhere --- */

const ROOMS = [["Reading hall", "1,200", "78%"], ["Children's library", "420", "81%"], ["Café", "180", "92%"], ["Workshops", "240", "44%"]]
const SAID: Record<string, React.ReactNode> = {
  "Which room is darkest?": <p>The <strong>workshops</strong>, with daylight in 44% of the room. They lie to the north, behind the stair. A window to the courtyard would bring them to about 60%.</p>,
  "Add them up": <p><strong>2,040 m²</strong> in these four rooms. That is a third of what the brief asks for.</p>,
}
export const LinePage: S = { name: "One line, anywhere", render: function R() {
  const pinned = React.useContext(Pinned)
  const [text, write] = React.useState(pinned ? "Which room is darkest?" : "")
  const [asked, ask] = React.useState<string | null>(pinned ? "Which room is darkest?" : null)
  const [ready, set] = React.useState(pinned)
  React.useEffect(() => {
    if (!asked || ready) return
    const t = setTimeout(() => set(true), 1300)
    return () => clearTimeout(t)
  }, [asked, ready])
  return (
    <Page>
      <div className="grid gap-8">
        <h1 className="font-heading text-3xl font-semibold">Rooms on the ground floor</h1>
        <Table label="Rooms on the ground floor"><TableHead><TableRow><TableHeader>Room</TableHeader><TableHeader numeric>Area, m²</TableHeader><TableHeader numeric>Daylight</TableHeader></TableRow></TableHead><TableBody>{ROOMS.map(([a, b, c]) => <TableRow key={a} className={ready && asked === "Which room is darkest?" && a === "Workshops" ? "bg-accent font-medium" : undefined}><TableCell>{a}</TableCell><TableCell numeric>{b}</TableCell><TableCell numeric>{c}</TableCell></TableRow>)}</TableBody></Table>
        <QuickAsk agent={suki} about="This table" state={asked && !ready ? "thinking" : "idle"} value={text} onValueChange={write} ideas={Object.keys(SAID)} onAsk={(q) => (write(q), ask(q), set(false))} onStop={() => ask(null)} onClose={() => (ask(null), write(""), set(false))} answer={ready && asked ? (SAID[asked] ?? <p>I can only see these four rooms. Ask me about their size or their daylight.</p>) : undefined} actions={<Button size="sm" variant="outline" onClick={() => (ask(null), write(""), set(false))}>Thank you</Button>} className="w-full" />
      </div>
    </Page>
  )
} }

/* ---------------------------------------------------------------- a wall of notes --- */

const WALL: WallNote[] = ([
  ["Where do I leave a wet umbrella?", "Mara", "ochre", "door"], ["A bench that looks at the ships", "Jon", "glass", "water"], ["Too many doors in the hall", "Lena", "signal", "door"], ["Children want to see out", "Mara", "ochre", "water"],
  ["The café closes before the library", "Jon", "glass", "evening"], ["No light over the bicycles", "Lena", "signal", "evening"], ["It should smell of wood", "Mara", "ochre", "inside"], ["Quiet corners, not quiet rooms", "Jon", "glass", "inside"],
  ["The door is hard to find", "Mara", "ochre", "door"], ["Can we stay until ten?", "Lena", "signal", "evening"], ["Steps down to the water", "Jon", "glass", "water"], ["Lamps you can move", "Lena", "signal", "inside"],
] as const).map(([text, by, tone, group], i) => ({ id: `w${i}`, text, by, tone, group }))
export const WallPage: S = { name: "Throw in everything", render: function R() {
  const pinned = React.useContext(Pinned)
  const [notes, set] = React.useState(WALL)
  const [sorted, sort] = React.useState(pinned)
  const [busy, think] = React.useState(false)
  const ask = (on: boolean) => {
    if (!on) return sort(false)
    think(true)
    setTimeout(() => (think(false), sort(true)), isStill() ? 0 : 1200)
  }
  return <Page wide><NoteWall title="What people said on Tuesday" agent={vera as Agent} notes={notes} sorted={sorted} busy={busy} onSortedChange={ask} onMove={(id, group) => set(notes.map((n) => (n.id === id ? { ...n, group } : n)))} onAdd={(text) => set([...notes, { id: `w${notes.length}`, text, by: "You", tone: "iris", group: "inside" }])} groups={[{ id: "door", title: "Getting in", about: "The way in is not clear yet." }, { id: "water", title: "The water", about: "People want to be near it." }, { id: "evening", title: "Evenings", about: "It closes too early for many." }, { id: "inside", title: "How it feels", about: "Wood, lamps and corners." }]} /></Page>
} }
