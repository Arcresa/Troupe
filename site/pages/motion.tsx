import * as React from "react"
import { Check, Copy } from "lucide-react"
import { AgentScope } from "@/components/troupe/agent-scope"
import { StateMark } from "@/components/troupe/state-mark"
import { Button } from "@/components/troupe/button"
import { Checkbox } from "@/components/troupe/checkbox"
import { Segmented } from "@/components/troupe/segmented"
import { Switch } from "@/components/troupe/switch"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { Arrivals } from "@/components/troupe/arrivals"
import { Roll } from "@/components/troupe/roll"
import { Swap } from "@/components/troupe/swap"
import { UserMessage } from "@/components/troupe/user-message"
import { useFlip } from "@/hooks/troupe/use-flip"
import { useLeaving } from "@/hooks/troupe/use-leaving"
import { HoldButton } from "@/components/troupe/hold-button"
import { InputGroup, InputGroupInput } from "@/components/troupe/input-group"
import { ThemeToggle } from "@/components/troupe/theme-toggle"
import { Ticker } from "@/components/troupe/ticker"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/troupe/popover"
import { DitherField } from "@/components/troupe/dither"
import { MassingModel } from "@/components/troupe/massing-model"
import { SelectionFrame } from "@/components/troupe/selection-frame"
import { Response } from "@/components/troupe/response"
import { ToolCall } from "@/components/troupe/tool-call"
import { cn } from "@/lib/utils"
import { nadia, omar } from "../../stories/cast"
import { Sheet, Sheets } from "../lib"

/* ---------------------------------------------------------------- curves --- */

function bezier(x1: number, y1: number, x2: number, y2: number) {
  const at = (a: number, b: number, t: number) => 3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t ** 2 + t ** 3
  return Array.from({ length: 40 }, (_, i) => [at(x1, x2, i / 39), at(y1, y2, i / 39)] as const)
}
/** Reads the curve from the stylesheet itself, so this page always shows what the kit really uses. */
function useCurve(token: string) {
  const [points, setPoints] = React.useState<(readonly [number, number])[]>([])
  React.useEffect(() => {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(token)
    const n = (raw.match(/-?[\d.]+/g) ?? []).map(Number)
    setPoints(raw.includes("cubic") ? bezier(n[0], n[1], n[2], n[3]) : n.map((v, i) => [i / (n.length - 1), v] as const))
  }, [token])
  return points
}
function Curve({ token, name, use, ms }: { token: string; name: string; use: string; ms: number }) {
  const points = useCurve(token)
  const [there, setThere] = React.useState(false)
  const d = points.map(([x, y], i) => `${i ? "L" : "M"}${(x * 200).toFixed(1)} ${(110 - y * 90).toFixed(1)}`).join("")
  return (
    <article className="grid grid-cols-[minmax(0,1fr)] content-start gap-4 border border-border p-4">
      <svg viewBox="-6 0 212 118" className="w-full" role="img" aria-label={`${name}: rises quickly, then ${token === "--tp-bounce" ? "overshoots and settles" : "slows down"}`}>
        <path d="M0 20H200M0 110H200" stroke="var(--border)" strokeWidth="1" />
        <path d={d} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <div className="relative h-9 rounded-md bg-muted p-1"><span aria-hidden className="absolute start-1 top-1 h-7 w-7 rounded-sm bg-primary motion-reduce:transition-none!" style={{ insetInlineStart: there ? "calc(100% - 2rem)" : "0.25rem", transition: `inset-inline-start ${ms * 2}ms var(${token})` }} /></div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-1"><h3 className="font-heading text-lg font-semibold">{name}</h3><p className="text-sm text-quiet">{use}</p></div>
      <div className="flex flex-wrap items-center justify-between gap-2"><code className="font-mono text-[13px] text-quiet">{token}</code><Button size="sm" variant="outline" onClick={() => setThere(!there)}>Play<span className="sr-only"> {name}</span></Button></div>
    </article>
  )
}

/* --------------------------------------------------------------- moments --- */

const WORDS = "Courtyard is the best option: it keeps the whole brief and stays under the new limit."
function Words() {
  const [n, setN] = React.useState(WORDS.length)
  React.useEffect(() => {
    if (n >= WORDS.length) return
    const t = setTimeout(() => setN(n + 5), 70)
    return () => clearTimeout(t)
  }, [n])
  return <div className="grid min-h-24 w-full content-start justify-items-start gap-3"><Response streaming={n < WORDS.length} className="min-h-12">{WORDS.slice(0, n)}</Response><Button size="sm" variant="outline" onClick={() => setN(0)}>Stream it</Button></div>
}
function Marks() {
  const order = ["thinking", "working", "speaking", "waiting", "done"] as const
  const [i, setI] = React.useState(0)
  return <AgentScope agent={omar} className="flex items-center gap-4"><StateMark state={order[i]} size={40} /><Button size="sm" variant="outline" onClick={() => setI((i + 1) % order.length)}>Next state</Button></AgentScope>
}
function CopyDemo() {
  const [on, setOn] = React.useState(false)
  return <Button variant="outline" onClick={() => (setOn(true), setTimeout(() => setOn(false), 1500))}><Swap on={on}>{[<Copy key="a" />, <Check key="b" />]}</Swap><Roll>{on ? "Copied" : "Copy"}</Roll></Button>
}
function Live() {
  const [on, setOn] = React.useState(true)
  return <AgentScope agent={nadia} className="grid w-full justify-items-start gap-3"><ToolCall className="w-full" title={on ? "Testing options" : "Tested 9 options"} state={on ? "input-available" : "output-available"} /><Button size="sm" variant="outline" onClick={() => setOn(!on)}>{on ? "Finish" : "Run"}</Button></AgentScope>
}
function Pick() {
  const [v, setV] = React.useState("ask")
  return <Segmented label="Permission" value={v} onValueChange={setV} options={[{ value: "off", label: "Off" }, { value: "ask", label: "Ask" }, { value: "allow", label: "Allow" }]} />
}
function Count() {
  const [n, setN] = React.useState(3)
  return <div className="flex items-center gap-4"><span className="font-heading text-3xl font-semibold"><Roll>{n}</Roll> <span className="text-base font-normal text-quiet">of 9 tested</span></span><Button size="sm" variant="outline" onClick={() => setN(n >= 9 ? 0 : n + 1)}>Next</Button></div>
}

const NAMES = ["Measure", "Test", "Decide"]
function Reorder() {
  const [list, setList] = React.useState(NAMES)
  const ref = useFlip<HTMLUListElement>(list)
  return <div className="flex w-full items-center justify-between gap-4"><ul ref={ref} role="list" className="grid flex-1 gap-1">{list.map((n) => <li key={n} data-flip={n} className="rounded-md bg-muted px-3 py-1.5 text-sm font-medium">{n}</li>)}</ul><Button size="sm" variant="outline" onClick={() => setList([...list.slice(1), list[0]])}>Move</Button></div>
}
function Arrive() {
  const [n, setN] = React.useState(1)
  return <AgentScope agent={nadia} className="flex w-full flex-col items-start gap-2"><Arrivals>{Array.from({ length: n }, (_, i) => <UserMessage key={i} className="max-w-full py-1.5 text-sm">{["Any news?", "Can we go lower?", "Thank you!"][i]}</UserMessage>)}</Arrivals><Button size="sm" variant="outline" onClick={() => setN(n >= 3 ? 1 : n + 1)}>{n >= 3 ? "Start over" : "Send"}</Button></AgentScope>
}

function Idea({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return <article className="grid grid-cols-[minmax(0,1fr)] content-start gap-4">{children}<div className="grid grid-cols-[minmax(0,1fr)] gap-1"><h3 className="font-heading text-lg font-semibold">{title}</h3><p className="text-sm text-quiet">{text}</p></div></article>
}
const stage = "dark relative grid h-72 place-items-center overflow-hidden bg-background text-foreground"
function Dither() {
  return <Idea title="Dots, not gradients" text="Shade, loading, progress and empty space are all made of the same square dots, in an order that spreads them evenly."><AgentScope agent={nadia} className={stage}><DitherField from="bottom" strength={0.95} live className="text-agent" /></AgentScope></Idea>
}
function Framed() {
  const [live, setLive] = React.useState(true)
  return <Idea title="The frame says: this one" text="Still, it marks what is chosen. Marching, it marks what is being worked on."><AgentScope agent={omar} className={stage}><SelectionFrame live={live} className="h-28 w-44" note={live ? "Working" : "Chosen"}><Button variant="ghost" onClick={() => setLive(!live)} className="size-full rounded-none">{live ? "Finish" : "Start again"}</Button></SelectionFrame></AgentScope></Idea>
}
function Stepped() {
  const SHOW = ["vaults.verdigris.1.2.0.0.0", "terraces.verdigris.0.2.4.0.0", "stairs.verdigris.1.0.2.0.0"]
  const [i, setI] = React.useState(0)
  return <Idea title="Steps, not slides" text="One picture becomes another through coarser and coarser blocks, then back. Six pictures, a third of a second."><AgentScope tone="verdigris" className={cn(stage, "content-center gap-3")}><MassingModel massing={SHOW[i]} label="A model that changes when you press the button" site={false} cells={96} className="w-60" /><Button size="sm" variant="outline" onClick={() => setI((i + 1) % SHOW.length)}>Change the form</Button></AgentScope></Idea>
}

function Refuse() {
  const [v, set] = React.useState("studio@")
  const bad = !/^\S+@\S+\.\S+$/.test(v)
  const [tried, setTried] = React.useState(0)
  return <form className="grid w-full gap-2" onSubmit={(e) => (e.preventDefault(), setTried(tried + 1))}><InputGroup key={tried} className={tried > 0 && bad ? "tp-nudge" : undefined}><InputGroupInput aria-label="Email" aria-invalid={(tried > 0 && bad) || undefined} value={v} onChange={(e) => set(e.target.value)} /><Button size="sm" type="submit">Invite</Button></InputGroup></form>
}
function Waiting() {
  const [on, set] = React.useState(false)
  return <Button loading={on} onClick={() => (set(true), setTimeout(() => set(false), 1800))}>Send 3 letters</Button>
}
function Leave() {
  const all = ["Structure", "Daylight", "Fire safety"]
  const [list, set] = React.useState(all)
  const rows = useLeaving(list, (x) => x)
  const ref = useFlip<HTMLUListElement>(rows.map((r) => r.item).join())
  return <div className="flex w-full items-center justify-between gap-4"><ul ref={ref} role="list" className="grid min-h-24 flex-1 content-start gap-1">{rows.map(({ item, leaving }) => <li key={item} data-flip={item} inert={leaving} className={cn("bg-muted px-3 py-1.5 text-sm font-medium", leaving && "tp-leave")}>{item}</li>)}</ul><Button size="sm" variant="outline" onClick={() => set(list.length > 1 ? list.slice(1) : all)}>{list.length > 1 ? "Remove" : "Again"}</Button></div>
}
function CountUp() {
  const [n, set] = React.useState(6240)
  return <div className="flex items-center gap-4"><span className="font-heading text-3xl font-semibold"><Ticker value={n} /></span><Button size="sm" variant="outline" onClick={() => set(n + 87)}>Add</Button></div>
}

const MOMENTS: { title: string; says: string; spec: string; show: React.ReactNode }[] = [
  { title: "Press", says: "I felt that.", spec: "3% smaller, 130 ms", show: <div className="flex flex-wrap gap-2"><Button>Press me</Button><Button variant="outline">Or me</Button></div> },
  { title: "Swap", says: "That worked.", spec: "Old icon out in 130 ms, new one lands", show: <CopyDemo /> },
  { title: "Choose", says: "It moved from there to here.", spec: "Marker slides, 360 ms, settle", show: <Pick /> },
  { title: "Tick and switch", says: "It is on now.", spec: "Tick drawn in 260 ms. The thumb stretches while held", show: <div className="flex items-center gap-6"><Checkbox aria-label="Example checkbox" defaultChecked /><Switch aria-label="Example switch" defaultChecked /></div> },
  { title: "Open", says: "This came from that button.", spec: "Resolves out of dots in four steps, 200 ms in, 130 ms out", show: <Popover><PopoverTrigger asChild><Button variant="outline">Open</Button></PopoverTrigger><PopoverContent aria-label="Example" className="w-56 text-sm">I came out of the dots: a quarter, a half, three quarters, whole.</PopoverContent></Popover> },
  { title: "Unfold", says: "There is more under here.", spec: "Opens to its own height, 280 ms", show: <Disclosure className="w-full"><DisclosureTrigger className="font-medium">What will it cost?</DisclosureTrigger><DisclosureContent><p className="pt-2 text-sm text-quiet">Usually under a dollar. You can set a daily limit.</p></DisclosureContent></Disclosure> },
  { title: "Marching frame", says: "This is running right now.", spec: "The selection line marches in steps, only while live", show: <Live /> },
  { title: "Words arrive", says: "I'm still writing.", spec: "Each new word fades in once, 320 ms", show: <Words /> },
  { title: "Nine squares", says: "What kind of busy.", spec: "A pattern per active state, solid when settled", show: <Marks /> },
  { title: "Reorder", says: "It went over there.", spec: "Rows glide to their new places, 220 ms", show: <Reorder /> },
  { title: "Arrive", says: "This is new.", spec: "Resolves out of dots, 340 ms. Never on first load", show: <Arrive /> },
  { title: "Roll", says: "This number changed.", spec: "New value rises in, 260 ms", show: <Count /> },
  { title: "Refuse", says: "Look at this again.", spec: "One short shake, 300 ms, once", show: <Refuse /> },
  { title: "Hold", says: "Are you sure?", spec: "Fills with dots for 900 ms, empties in 160", show: <HoldButton onHold={() => {}}>Hold to remove</HoldButton> },
  { title: "Wait", says: "I'm on it.", spec: "Words give way to a mark. Width and focus stay", show: <Waiting /> },
  { title: "Leave", says: "That one is gone.", spec: "Dissolves in 130 ms, then the rest closes up", show: <Leave /> },
  { title: "Count", says: "It went up by this much.", spec: "Only the digits that differ turn over, 320 ms", show: <CountUp /> },
  { title: "Day and night", says: "Everything changed, from here.", spec: "The sun becomes a moon dot by dot. The theme spreads in 16 steps", show: <ThemeToggle size="icon" variant="outline" /> },
]

export function Motion() {
  return (
    <Sheets title="Motion" intro="Every movement answers one question: did that work, what changed, or is something still running. If it answers none of them, it is not in the kit.">
      <Sheet title="Three ideas do all the work" text="They come from the drawing board and the first screens: the dot, the selection frame, and the step."><div className="grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-3"><Dither /><Framed /><Stepped /></div></Sheet>
      <Sheet title="Small moments, and what they say">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {MOMENTS.map((m) => (
            <article key={m.title} className="flex min-w-0 flex-col bg-background">
              <div className="grid min-h-36 min-w-0 flex-1 place-items-center p-5">{m.show}</div>
              <div className="grid grid-cols-[minmax(0,1fr)] gap-0.5 border-t border-border px-4 py-3"><h3 className="font-heading font-semibold">{m.title}</h3><p>“{m.says}”</p><p className="text-sm text-quiet">{m.spec}</p></div>
            </article>
          ))}
        </div>
      </Sheet>
      <Sheet title="Four curves, three speeds" text="The springs are sampled from real ones into plain CSS, so the kit needs no animation library. Played at half speed here.">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 2xl:grid-cols-4">
          <Curve token="--tp-out" name="Out" ms={340} use="Things that appear. Fast at first, so they feel immediate." />
          <Curve token="--tp-glide" name="Glide" ms={280} use="Things that open and push others aside. It starts softly, so the page never jumps." />
          <Curve token="--tp-settle" name="Settle" ms={360} use="Things that move from one place to another." />
          <Curve token="--tp-bounce" name="Bounce" ms={520} use="Small confirmations only: a tick, a mark, an icon." />
        </div>
        <CodeBlockSpeeds />
      </Sheet>
      <Sheet title="When someone wants less" text="A system setting for reduced motion turns movement into a short fade. The change is still visible, and nothing travels or loops. The pace in “Change the look” does the same for everyone else, and MotionToggle puts a pause button in your own product.">
        <ul className="grid grid-cols-[minmax(0,1fr)] content-start border-y border-border">
          {["Leaving is faster than arriving.", "Things that move glide. Things that appear or change come in steps, as dots.", "Work that repeats a hundred times a day does not animate: typing, arrow keys, switching rows.", "Avatars and models stop when they leave the screen, and share one slow clock."].map((t) => <li key={t} className="border-border py-3 not-first:border-t">{t}</li>)}
        </ul>
      </Sheet>
    </Sheets>
  )
}
function CodeBlockSpeeds() {
  return (
    <dl className="grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-4 sm:grid-cols-3">
      {[["--tp-fast", "130 ms", "Answers to a press, and anything leaving"], ["--tp-base", "200 ms", "Menus, popovers and dialogs"], ["--tp-slow", "340 ms", "Sheets, messages and lists"]].map(([t, ms, use]) => (
        <div key={t} className="flex flex-col-reverse justify-end gap-0.5 border-t border-border pt-3"><dt className="text-sm text-quiet"><code className="font-mono">{t}</code><span className="block">{use}</span></dt><dd className="text-2xl font-semibold tracking-tight">{ms}</dd></div>
      ))}
    </dl>
  )
}
