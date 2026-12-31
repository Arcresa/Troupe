import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Box, Hand, MousePointer2, Pencil } from "lucide-react"
import type { Autonomy } from "@/components/troupe/autonomy-picker"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentAvatarStack } from "@/components/troupe/agent-avatar-stack"
import { AgentCard, AgentPanel } from "@/components/troupe/agent-card"
import { AgentIdentity } from "@/components/troupe/agent-identity"
import { AgentMessage } from "@/components/troupe/agent-message"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentSelect } from "@/components/troupe/agent-select"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { Arrivals } from "@/components/troupe/arrivals"
import { AutonomySelect } from "@/components/troupe/autonomy-select"
import { Badge } from "@/components/troupe/badge"
import { Button } from "@/components/troupe/button"
import { Card } from "@/components/troupe/card"
import { Confidence } from "@/components/troupe/confidence"
import { ContextMeter } from "@/components/troupe/context-meter"
import { Dial } from "@/components/troupe/dial"
import { DotLoader } from "@/components/troupe/dot-loader"
import { GhostInput } from "@/components/troupe/ghost-input"
import { Handoff } from "@/components/troupe/handoff"
import { Input } from "@/components/troupe/input"
import { Label } from "@/components/troupe/label"
import { Marker } from "@/components/troupe/marker"
import { MicSelect } from "@/components/troupe/mic-select"
import { ModelPicker } from "@/components/troupe/model-picker"
import { ModelSelect } from "@/components/troupe/model-select"
import { OpenIn } from "@/components/troupe/open-in"
import { Roll } from "@/components/troupe/roll"
import { SelectionFrame } from "@/components/troupe/selection-frame"
import { Separator } from "@/components/troupe/separator"
import { Shimmer } from "@/components/troupe/shimmer"
import { Slider } from "@/components/troupe/slider"
import { SourceLink } from "@/components/troupe/source-link"
import { SpeechInput } from "@/components/troupe/speech-input"
import { StateMark } from "@/components/troupe/state-mark"
import { ToolCall } from "@/components/troupe/tool-call"
import { UserMessage } from "@/components/troupe/user-message"
import { VoiceLevels } from "@/components/troupe/voice-levels"
import { bruno, cast, fleet, nadia, omar, pixel, sources, suki, vera } from "./cast"
import { PlanDrawing } from "./project"

/** The parts that belong to an agent, each at work in a conversation, a list or a setting. */
const meta: Meta = { title: "In use with agents" }
export default meta
type S = StoryObj

export const UseAgentAvatarStack: S = { name: "Who is on it", render: () => (
  <Card className="mx-auto w-full max-w-xl px-5 py-2">
    {[["Harbour Library", "Under 15 metres by Thursday", cast], ["Hill School", "Permit drawings", [pixel, vera]], ["Mill houses", "Letters to the site", [omar, bruno, nadia]]].map(([name, note, who], i) => <React.Fragment key={String(name)}>{i > 0 && <Separator />}<div className="flex items-center gap-4 py-4"><div className="min-w-0 flex-1"><h3 className="font-semibold">{String(name)}</h3><p className="text-sm text-quiet">{String(note)}</p></div><AgentAvatarStack agents={who as typeof cast} max={4} size={36} /></div></React.Fragment>)}
  </Card>
) }
export const UseAgentCard: S = { name: "A result in a conversation", render: () => (
  <AgentScope agent={vera} className="mx-auto w-full max-w-xl">
    <AgentMessage agent={vera} state="done">
      <p>One stair is too narrow. This is what the code says and what is drawn:</p>
      <AgentCard className="mt-3 grid gap-2 p-1.5"><p className="px-3 pt-2 text-sm font-medium">Stair 2, ground floor</p><AgentPanel className="grid grid-cols-3 gap-4 p-4 text-sm"><div><p className="text-quiet">Drawn</p><p className="font-semibold">1.10 m</p></div><div><p className="text-quiet">Asked for</p><p className="font-semibold">1.20 m</p></div><div><p className="text-quiet">People</p><p className="font-semibold">180</p></div></AgentPanel></AgentCard>
    </AgentMessage>
  </AgentScope>
) }
export const UseAgentIdentity: S = { name: "At the head of a panel", render: () => (
  <Card className="mx-auto w-full max-w-md">
    <div className="flex items-center justify-between gap-3 border-b border-border p-4"><AgentIdentity agent={nadia} state="working" activity="Testing 6 of 9" /><Button size="sm" variant="outline">Stop</Button></div>
    <ul role="list" className="grid gap-1 p-4 text-sm">{["Read the new height limit", "Drew nine options", "Testing daylight in each one"].map((t, i) => <li key={t} className="flex items-center gap-2.5 py-1"><AgentScope agent={nadia}><StateMark state={i < 2 ? "done" : "working"} /></AgentScope><span className={i < 2 ? "text-quiet" : "font-medium"}>{t}</span></li>)}</ul>
  </Card>
) }
export const UseAgentMessage: S = { name: "Question and answer", render: () => (
  <div className="mx-auto grid w-full max-w-xl gap-6">
    <UserMessage>Which option keeps the whole brief under 15 metres?</UserMessage>
    <AgentMessage agent={nadia} state="done">The courtyard does. It is 14.6 metres high, and it gives up nothing from the brief. Terraces is lower and brighter, but 150 m² short.</AgentMessage>
    <UserMessage>And the light in the reading hall?</UserMessage>
    <AgentMessage agent={suki} state="speaking">Six hours of sun in March, from ten in the morning. In December</AgentMessage>
  </div>
) }
export const UseAgentScope: S = { name: "Same parts, three agents", render: () => (
  <div className="mx-auto grid w-full max-w-3xl gap-4 sm:grid-cols-3">
    {([[nadia, "Send 3 emails", "waiting"], [omar, "Read the letter", "done"], [vera, "See the remark", "error"]] as const).map(([agent, act, state]) => <AgentScope key={agent.id} agent={agent} state={state} className="grid content-start gap-4 rounded-xl border border-agent-line bg-agent-soft p-4"><AgentAvatar agent={agent} state={state} size={64} decorative /><div className="grid gap-1"><h3 className="font-semibold">{agent.name}</h3><AgentStateLabel state={state} /></div><Button variant="agent">{act}</Button></AgentScope>)}
  </div>
) }
export const UseAgentSelect: S = { name: "Give somebody a task", render: function R() {
  const [who, set] = React.useState("vera")
  return (
    <Card className="mx-auto grid w-full max-w-md gap-4 p-5">
      <div className="grid gap-1.5"><Label htmlFor="use-as">Task</Label><Input id="use-as" defaultValue="Check every stair against the new code" /></div>
      <div className="flex items-center justify-between gap-3 border-t border-border pt-4"><span className="text-sm text-quiet">Who should do it?</span><AgentSelect label="Who should do it" agents={cast} value={who} onValueChange={set} /></div>
      <Button>Give it to {cast.find((a) => a.id === who)?.name}</Button>
    </Card>
  )
} }
export const UseAgentStateLabel: S = { name: "In a list of agents", render: () => (
  <Card className="mx-auto w-full max-w-xl px-5 py-2">{fleet.slice(0, 5).map((f, i) => <React.Fragment key={f.agent.id}>{i > 0 && <Separator />}<AgentScope agent={f.agent} state={f.state} className="flex items-center gap-3 py-3"><AgentAvatar agent={f.agent} state={f.state} size={36} decorative /><div className="min-w-0 flex-1"><p className="text-sm font-medium">{f.agent.name}</p><p className="truncate text-sm text-quiet">{f.task}</p></div><AgentStateLabel state={f.state}>{f.activity}</AgentStateLabel></AgentScope></React.Fragment>)}</Card>
) }
export const UseStateMark: S = { name: "Steps of a task", render: () => (
  <AgentScope agent={pixel} className="mx-auto w-full max-w-md"><Card className="px-5 py-2">{([["done", "Lowered the roof on A-201", "14:02"], ["done", "Lowered the roof on A-301", "14:05"], ["working", "Redrawing the south front", "now"], ["waiting", "Which brick should the plinth have?", "needs you"], ["idle", "Update the list of sheets", ""]] as const).map(([state, name, when], i) => <React.Fragment key={name}>{i > 0 && <Separator />}<div className="flex items-center gap-3 py-3 text-sm"><StateMark state={state} /><span className="flex-1">{name}</span><span className="text-quiet">{when}</span></div></React.Fragment>)}</Card></AgentScope>
) }
export const UseArrivals: S = { name: "News as it comes in", render: function R() {
  const news = [["Ida", "changed A-301"], ["Vera", "left a remark on stair 2"], ["Omar", "sent a letter to Lena"], ["Bruno", "found 40 m² too many"], ["Suki", "finished the sun study"]]
  const [n, set] = React.useState(3)
  return (
    <Card className="mx-auto grid h-80 w-full max-w-md grid-rows-[auto_minmax(0,1fr)] overflow-hidden">
      <div className="flex items-center justify-between border-b border-border p-3 ps-5"><h3 className="font-semibold">Today</h3><Button size="sm" variant="outline" onClick={() => set(n + 1)}>Something happens</Button></div>
      <ul role="list" className="overflow-hidden px-5"><Arrivals>{Array.from({ length: Math.min(n, 6) }, (_, i) => n - 1 - i).map((k) => <li key={k} className="tp-arrive flex justify-between gap-3 border-b border-border py-3 text-sm"><span><span className="font-medium">{news[k % 5][0]}</span> {news[k % 5][1]}</span><span className="text-quiet tabular-nums">14:{String(20 + k).padStart(2, "0")}</span></li>)}</Arrivals></ul>
    </Card>
  )
} }
export const UseAutonomySelect: S = { name: "Under the message box", render: function R() {
  const [v, set] = React.useState<Autonomy>("ask-changes")
  return (
    <AgentScope agent={nadia} className="mx-auto w-full max-w-lg"><div className="grid gap-6 rounded-xl border border-border bg-card p-4"><p className="text-sm text-quiet">Redraw the front so that it follows the new roof line</p><div className="flex items-center justify-between"><AutonomySelect value={v} onValueChange={set} /><Button variant="agent" size="sm">Ask Nadia</Button></div></div></AgentScope>
  )
} }
const MODELS = [{ value: "swift", label: "Swift", description: "Short questions, answers at once" }, { value: "careful", label: "Careful", description: "Checks its own work" }]
export const UseModelSelect: S = { name: "Under the message box", render: function R() {
  const [v, set] = React.useState("careful")
  return <div className="mx-auto grid w-full max-w-lg gap-6 rounded-xl border border-border bg-card p-4"><p className="text-sm text-quiet">Compare the three best options by cost</p><div className="flex items-center justify-between"><ModelSelect models={MODELS} value={v} onValueChange={set} /><Button size="sm">Send</Button></div></div>
} }
export const UseModelPicker: S = { name: "In an agent's settings", render: function R() {
  const [v, set] = React.useState("vision")
  const [care, setCare] = React.useState([70])
  return (
    <AgentScope agent={vera} className="mx-auto w-full max-w-md"><Card className="grid gap-5 p-5">
      <AgentIdentity agent={vera} showState={false} />
      <div className="flex items-center justify-between gap-3 border-t border-border pt-4 text-sm"><span className="font-medium">Thinks with</span><ModelPicker value={v} onValueChange={set} models={[{ value: "vision", name: "Planar Vision", maker: "Planar", good: "Reads drawings and photographs", speed: 2, cost: 3 }, { value: "text", name: "Planar Text", maker: "Planar", good: "Long documents, quickly", speed: 3, cost: 2 }, { value: "small", name: "Quay Small", maker: "Quay", good: "Runs on your own computer", speed: 3, cost: 1 }]} /></div>
      <div className="grid gap-3"><div className="flex justify-between text-sm"><span className="font-medium">Care</span><span className="text-quiet">{care[0] > 60 ? "Looks twice" : "Goes quickly"}</span></div><Slider label="Care" value={care} onValueChange={setCare} max={100} step={10} /></div>
    </Card></AgentScope>
  )
} }
export const UseMicSelect: S = { name: "Before a call", render: function R() {
  const [mic, set] = React.useState("desk")
  return (
    <Card className="mx-auto grid w-full max-w-md gap-5 p-5">
      <div className="flex items-center gap-4"><AgentAvatar agent={omar} state="listening" size={64} decorative /><div className="grid gap-1"><h3 className="font-heading text-lg font-semibold">Talk to Omar</h3><p className="text-sm text-quiet">Say something. The bars should move.</p></div></div>
      <AgentScope agent={omar}><VoiceLevels levels={Array.from({ length: 40 }, (_, i) => 0.15 + 0.7 * Math.abs(Math.sin(i / 2.6) * Math.cos(i / 6)))} /></AgentScope>
      <MicSelect value={mic} onValueChange={set} devices={[{ id: "desk", name: "Microphone on the desk" }, { id: "head", name: "Headset" }]} />
      <Button>Start the call</Button>
    </Card>
  )
} }
export const UseConfidence: S = { name: "Under an answer", render: () => (
  <div className="mx-auto grid w-full max-w-xl gap-6">
    <AgentMessage agent={vera} state="done"><p>Stair 2 has to be 1.20 metres wide. It serves 180 people.</p><div className="mt-2"><Confidence level="sure" check="Section 7.3 of the building code" /></div></AgentMessage>
    <AgentMessage agent={bruno} state="done"><p>The timber should cost about €42,000.</p><div className="mt-2"><Confidence level="unsure" check="Two of three offers are still missing" /></div></AgentMessage>
  </div>
) }
export const UseContextMeter: S = { name: "At the head of a long conversation", render: () => (
  <Card className="mx-auto w-full max-w-xl overflow-hidden">
    <div className="flex items-center justify-between gap-3 border-b border-border p-4"><AgentIdentity agent={nadia} state="idle" /><ContextMeter used={148000} limit={200000} parts={[{ label: "Messages", tokens: 96000 }, { label: "Files", tokens: 52000 }]} onCompact={() => {}} /></div>
    <div className="grid gap-4 p-5"><UserMessage>Put the terraces back in, please.</UserMessage><AgentMessage agent={nadia} state="done">They are back, as option four. The first three stay as they were.</AgentMessage></div>
  </Card>
) }
export const UseDial: S = { name: "How freely an agent works", render: function R() {
  const [v, set] = React.useState(40)
  return (
    <AgentScope agent={suki} className="mx-auto w-full max-w-lg"><Card className="grid items-center gap-6 p-6 sm:grid-cols-[auto_minmax(0,1fr)]"><Dial label="Freedom" value={v} onValueChange={set} size={150} /><div className="grid gap-3"><AgentIdentity agent={suki} showState={false} /><p className="text-sm">{v < 30 ? "Shows one careful answer and asks before each step." : v < 70 ? "Tries a few ways and shows the best two." : "Tries what nobody asked for, and shows you everything."}</p></div></Card></AgentScope>
  )
} }
export const UseDotLoader: S = { name: "While a result is made", render: () => (
  <AgentScope agent={suki} className="mx-auto w-full max-w-lg"><Card className="overflow-hidden"><div className="grid h-52 place-items-center border-b border-border bg-agent-soft"><DotLoader name="ripple" size={72} className="text-agent" label="Working out the sun" /></div><div className="flex items-center justify-between gap-3 p-4 text-sm"><div><p className="font-medium">Sun in the reading hall</p><p className="text-quiet">Hour 9 of 24, about a minute left</p></div><Button size="sm" variant="outline">Stop</Button></div></Card></AgentScope>
) }
export const UseGhostInput: S = { name: "Write a letter", render: function R() {
  const [text, set] = React.useState("Dear Lena, the stair in the east")
  return (
    <Card className="mx-auto grid w-full max-w-xl gap-3 p-5">
      <div className="flex items-center gap-3 border-b border-border pb-3 text-sm"><span className="text-quiet">To</span><Badge variant="outline">Lena Brandt</Badge></div>
      <GhostInput label="Letter" value={text} onValueChange={set} rows={5} suggest={(t) => (/east\s*$/.test(t) ? `${t.endsWith(" ") ? "" : " "}wing is 1.10 m wide, and for 180 people it has to be 1.20 m. Could the west wall move by ten centimetres?` : /metres\?\s*$/.test(t) ? "\nBest wishes, Mara" : null)} />
      <Button className="justify-self-start">Send</Button>
    </Card>
  )
} }
export const UseHandoff: S = { name: "Between two answers", render: () => (
  <div className="mx-auto grid w-full max-w-xl gap-5">
    <AgentMessage agent={nadia} state="done">The courtyard option is ready. I am not sure about the ways out.</AgentMessage>
    <Handoff from={nadia} to={vera} brief="Check that the courtyard option still has two ways out." />
    <AgentMessage agent={vera} state="thinking" activity="Reading section 7.3" />
  </div>
) }
export const UseMarker: S = { name: "In a conversation", render: () => (
  <div className="mx-auto grid w-full max-w-xl gap-5">
    <Marker>Yesterday, 16:20</Marker>
    <UserMessage>Send it to the engineer when you are done.</UserMessage>
    <AgentMessage agent={omar} state="done">Sent. She usually answers within a day.</AgentMessage>
    <Marker kind="new">New since you were here</Marker>
    <AgentMessage agent={omar} state="done">Lena answered: the west wall can move by ten centimetres.</AgentMessage>
  </div>
) }
export const UseOpenIn: S = { name: "Go on somewhere else", render: () => (
  <Card className="mx-auto grid w-full max-w-lg gap-4 p-5">
    <p className="text-pretty">“How do library roofs deal with a height limit of 15 metres, with the plant on top?”</p>
    <div className="flex items-center justify-between border-t border-border pt-4"><span className="text-sm text-quiet">Asked on Monday, 4 answers</span><OpenIn text="How do library roofs deal with a height limit of 15 metres?" places={[{ name: "A new conversation", href: (t) => `https://example.com/?q=${encodeURIComponent(t)}` }, { name: "Your notes", href: (t) => `https://example.org/?q=${encodeURIComponent(t)}` }]}>Open in</OpenIn></div>
  </Card>
) }
export const UseRoll: S = { name: "One line that says what goes on", render: function R() {
  const says = ["Reading 14 sheets", "Checking stair 2", "Asking section 7.3", "Writing it down"]
  const [i, set] = React.useState(0)
  return (
    <AgentScope agent={vera} state="working" className="mx-auto w-full max-w-md"><AgentCard className="tp-live flex items-center gap-4 p-4"><AgentAvatar agent={vera} state="working" size={48} decorative /><div className="min-w-0 flex-1"><p className="text-sm text-quiet">Vera</p><p className="truncate font-semibold"><Roll>{says[i]}</Roll></p></div><Button size="sm" variant="outline" onClick={() => set((i + 1) % 4)}>Next step</Button></AgentCard></AgentScope>
  )
} }
export const UseSelectionFrame: S = { name: "Chosen on a drawing", render: () => (
  <AgentScope agent={vera} className="relative mx-auto w-full max-w-xl rounded-lg border border-border bg-card p-6 pt-16">
    <div className="relative"><PlanDrawing /><SelectionFrame label="Stair 2" note="1.10 m" live className="absolute! top-[53%] left-[7%] h-[31%] w-[16%]" /></div>
    <div className="absolute end-4 top-4 flex gap-1 rounded-lg border border-border bg-background p-1"><Button size="icon-sm" variant="secondary" aria-label="Choose"><MousePointer2 /></Button><Button size="icon-sm" variant="ghost" aria-label="Move"><Hand /></Button><Button size="icon-sm" variant="ghost" aria-label="Draw"><Pencil /></Button><Button size="icon-sm" variant="ghost" aria-label="Volume"><Box /></Button></div>
  </AgentScope>
) }
export const UseShimmer: S = { name: "Between two steps", render: () => (
  <div className="mx-auto grid w-full max-w-lg gap-4">
    <UserMessage>Is anything on the ground floor out of date?</UserMessage>
    <AgentScope agent={vera} className="grid gap-3"><ToolCall title="Read 14 sheets" tool="read_sheets" state="output-available" detail="2 s" /><div className="flex items-center gap-3 px-4 text-sm"><StateMark state="thinking" /><Shimmer>Comparing them with the model</Shimmer></div></AgentScope>
  </div>
) }
export const UseSourceLink: S = { name: "Under an answer", render: () => (
  <Card className="mx-auto grid w-full max-w-lg gap-4 p-5">
    <p className="text-pretty">Buildings on the quay may rise 15 metres from 1 March, and lift rooms on the roof count.</p>
    <Separator />
    <ul role="list" className="grid gap-3">{sources.map((s) => <li key={s.url}><SourceLink source={s} /></li>)}</ul>
  </Card>
) }
export const UseSpeechInput: S = { name: "A note on site", render: function R() {
  const [notes, add] = React.useState(["Rust on the second column, about a hand wide."])
  return (
    <Card className="mx-auto grid w-full max-w-md gap-4 p-5">
      <h3 className="font-heading text-lg font-semibold">Quay, building A</h3>
      <ul role="list" className="grid gap-2 text-sm">{notes.map((n) => <li key={n} className="rounded-md bg-secondary px-3 py-2.5">{n}</li>)}</ul>
      <div className="flex items-center gap-3 border-t border-border pt-4 text-sm"><SpeechInput onText={(t, final) => final && add([...notes, t])} /><span className="text-quiet">Press and say what you see</span></div>
    </Card>
  )
} }
