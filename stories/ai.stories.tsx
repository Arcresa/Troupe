import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentMessage } from "@/components/troupe/agent-message"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentSpec } from "@/components/troupe/agent-spec"
import { AudioPlayer } from "@/components/troupe/audio-player"
import { BarList } from "@/components/troupe/bar-list"
import { Button } from "@/components/troupe/button"
import { ChainOfThought } from "@/components/troupe/chain-of-thought"
import { Commit } from "@/components/troupe/commit"
import { EnvironmentVariables } from "@/components/troupe/environment-variables"
import { Flow, type FlowNode } from "@/components/troupe/flow"
import { GeneratedImage } from "@/components/troupe/generated-image"
import { Marker } from "@/components/troupe/marker"
import { MassingModel } from "@/components/troupe/massing-model"
import { MessageBranch } from "@/components/troupe/message-branch"
import { MicSelect } from "@/components/troupe/mic-select"
import { ModelPicker, type ModelInfo } from "@/components/troupe/model-picker"
import { OpenIn } from "@/components/troupe/open-in"
import { PackageInfo } from "@/components/troupe/package-info"
import { Response } from "@/components/troupe/response"
import { Sandbox } from "@/components/troupe/sandbox"
import { SchemaDisplay } from "@/components/troupe/schema-display"
import { Snippet } from "@/components/troupe/snippet"
import { SpeechInput } from "@/components/troupe/speech-input"
import { Transcription, type TranscriptLine } from "@/components/troupe/transcription"
import { UserMessage } from "@/components/troupe/user-message"
import { VoicePicker } from "@/components/troupe/voice-picker"
import { WebPreview } from "@/components/troupe/web-preview"
import { bruno, nadia, omar, pixel, suki, vera } from "./cast"
import { peaks, quay, voiceMemo } from "./media"
import { court } from "./project"

const meta: Meta = { title: "Agent parts, more" }
export default meta
type S = StoryObj

export const StepByStep: S = { render: () => <AgentScope agent={nadia} className="max-w-xl"><ChainOfThought summary="Worked it out in 4 steps" steps={[{ id: "1", kind: "search", title: "Searched for the new height rule", found: [{ label: "City notice: quay heights", url: "https://example.com/quay" }, { label: "Planning rules, section 4.2", url: "https://example.org/rules" }] }, { id: "2", kind: "read", title: "Read section 4.2", detail: "Rooftop plant and lift overruns count towards the height." }, { id: "3", kind: "look", title: "Looked at the present scheme", picture: <MassingModel massing={court} label="The present scheme" cells={88} /> }, { id: "4", kind: "think", title: "The plan has to spread out", detail: "One floor less means 940 m² that must go somewhere else." }]} /></AgentScope> }
export const StillThinking: S = { render: () => <AgentScope agent={vera} className="max-w-xl"><ChainOfThought streaming steps={[{ id: "1", kind: "read", title: "Read the fire rules" }, { id: "2", kind: "search", title: "Looking for the width of escape stairs" }]} /></AgentScope> }
export const SeveralAnswers: S = { render: function B() { const [n, set] = React.useState(2); const a = ["Courtyard is best. It keeps the whole brief and stays under the limit.", "It depends on what counts more. Terraces have the most daylight, Courtyard the most area.", "Start with Courtyard, and borrow the stepped roof from Terraces."]; return <div className="grid max-w-xl gap-4"><UserMessage>Which option would you take?</UserMessage><AgentMessage agent={nadia}><div key={n} className="tp-arrive"><Response>{a[n - 1]}</Response></div><MessageBranch current={n} count={3} onCurrentChange={set} /></AgentMessage></div> } }
export const NewDay: S = { render: () => <AgentScope agent={omar} className="grid max-w-xl gap-5"><Marker>Monday, 28 December</Marker><UserMessage>Please write to the three consultants.</UserMessage><Marker kind="new">2 new messages</Marker><AgentMessage agent={omar}><Response>{"All three letters are written. Two have answered already."}</Response></AgentMessage></AgentScope> }
export const TakeItAlong: S = { render: () => <div className="grid max-w-md justify-items-start gap-3"><p className="text-sm">“How do library roofs deal with a height limit of 15 metres?”</p><OpenIn text="How do library roofs deal with a height limit of 15 metres?" places={[{ name: "Search the web", href: (t) => `https://duckduckgo.com/?q=${encodeURIComponent(t)}` }, { name: "Write an email", href: (t) => `mailto:?body=${encodeURIComponent(t)}` }]} /></div> }

const models: ModelInfo[] = [{ value: "atlas-l", name: "Atlas Large", maker: "Atlas", good: "Long tasks with many steps", speed: 1, cost: 3 }, { value: "atlas-s", name: "Atlas Small", maker: "Atlas", good: "Quick answers and sorting", speed: 3, cost: 1 }, { value: "plan-v", name: "Planar Vision", maker: "Planar", good: "Reads drawings and photos", speed: 2, cost: 2 }, { value: "plan-c", name: "Planar Code", maker: "Planar", good: "Writes scripts for models", speed: 2, cost: 2 }, { value: "home", name: "On this computer", maker: "Local", good: "Nothing leaves the studio", speed: 1, cost: 1 }]
export const ManyModels: S = { render: function M() { const [v, set] = React.useState("plan-v"); return <div className="flex max-w-lg flex-wrap items-center gap-2 border border-border p-3 text-sm">Answer with <ModelPicker models={models} value={v} onValueChange={set} /></div> } }
export const SetUp: S = { render: () => <AgentSpec className="max-w-2xl" agent={vera} model="Planar Vision, June" instructions={"Check every changed sheet against the city building code.\nName the section, the place and what is asked for.\nIf the drawing does not show enough, pass it to a person."} tools={[{ name: "read_sheet", description: "Opens one sheet of the set.", input: { type: "object", properties: { number: { type: "string" } }, required: ["number"] } }, { name: "find_rule", description: "Looks up a section of the building code." }]} output={"type Remark = {\n  section: string\n  place: string\n  outcome: \"meets\" | \"fails\" | \"unclear\"\n}"} /> }

/* ------------------------------------------------------------------ voice --- */
const said: TranscriptLine[] = [{ at: 0, who: "Lena", text: "I looked at the new sections this morning." }, { at: 2.6, who: "Lena", text: "The beam over the reading hall is the one that worries me." }, { at: 5.4, who: "Omar", text: "Is it the duct, or the span?" }, { at: 7.1, who: "Lena", text: "The duct. It crosses exactly where the beam is deepest." }, { at: 10.2, who: "Omar", text: "Then I'll ask Ida to move it, and send you the drawing today." }]
export const Listen: S = { render: function A() { const [t, set] = React.useState(0); const audio = React.useRef<HTMLAudioElement>(null); return <AgentScope agent={omar} className="grid max-w-lg gap-3"><AudioPlayer src={voiceMemo()} title="Call with Lena" peaks={peaks} duration={14} onTimeChange={set} audioRef={audio} /><Transcription lines={said} time={t} onSeek={(s) => { if (audio.current) audio.current.currentTime = s; set(s) }} className="border border-border" /></AgentScope> } }
export const Said: S = { render: function T() { const [t, set] = React.useState(5.6); return <AgentScope agent={omar} className="max-w-lg"><Transcription lines={said} time={t} onSeek={set} className="border border-border" /></AgentScope> } }
export const Speak: S = { render: function D() { const [text, set] = React.useState(""); const [bad, say] = React.useState(""); return <AgentScope agent={nadia} className="grid max-w-md gap-3"><div className="flex min-h-14 items-center gap-3 border border-input/80 px-4 py-2"><p className={text ? "min-w-0 flex-1 text-sm" : "min-w-0 flex-1 text-sm text-quiet"}>{text || "Press the microphone and talk"}</p><SpeechInput onText={(t) => (set(t), say(""))} onProblem={say} /></div>{bad && <p className="text-[13px] text-alarm">{bad}. You can type instead.</p>}</AgentScope> } }
export const WhichMic: S = { render: function M() { const [v, set] = React.useState("desk"); return <div className="grid max-w-sm gap-5"><MicSelect value={v} onValueChange={set} devices={[{ id: "desk", name: "Microphone on the desk" }, { id: "head", name: "Headset" }, { id: "cam", name: "Camera" }]} /><MicSelect value="" onValueChange={() => {}} label="Before permission" /></div> } }
export const HowItSounds: S = { render: function V() { const [v, set] = React.useState("low"); return <AgentScope agent={omar} className="max-w-md"><VoicePicker value={v} onValueChange={set} voices={[{ value: "low", name: "Quay", sound: "Low and unhurried", speaks: "English and Arabic", sample: voiceMemo() }, { value: "clear", name: "Atrium", sound: "Clear and bright", speaks: "English", sample: voiceMemo() }, { value: "dry", name: "Plaster", sound: "Dry, to the point", speaks: "English and Norwegian", sample: voiceMemo() }]} /></AgentScope> } }

/* ------------------------------------------------------------------- code --- */
export const OneLine: S = { render: () => <div className="grid max-w-xl gap-6"><Snippet command={{ npm: "npx shadcn@latest add Arcresa/Troupe/snippet", pnpm: "pnpm dlx shadcn@latest add Arcresa/Troupe/snippet", bun: "bunx shadcn@latest add Arcresa/Troupe/snippet" }} /><Snippet label="Address" command="https://halden.example/r/snippet.json" /></div> }
export const Saved: S = { render: () => <div className="grid max-w-xl gap-3"><Commit hash="9f31c2ab7710" message="Count rooftop plant towards the height" author="Ida" picture={<AgentAvatar agent={pixel} size={32} decorative />} when="12 minutes ago" files={[{ path: "model/rules/height.ts", added: 9, removed: 3 }, { path: "model/city.ts", added: 14, kind: "added" }, { path: "model/old-rule.ts", removed: 22, kind: "removed" }]} /><Commit hash="4b07e11d02aa" message="Name the sheets after their floors" author="Lena Brandt" when="yesterday" /></div> }
const run = `import { terraces, daylight } from "./model"\n\nfor (const option of terraces(9)) {\n  console.log(option.name, daylight(option))\n}`
export const RunIt: S = { render: function R() { const [s, set] = React.useState<"ready" | "running" | "done">("done"); return <AgentScope agent={suki} className="max-w-2xl"><Sandbox title="daylight.ts" code={run} state={s} command="node daylight.ts" output={s === "ready" ? "" : "Terraces 84\nCourtyard 78\nTowers 61"} exitCode={s === "done" ? 0 : undefined} result={<BarList label="Rooms with daylight" max={100} format={(n) => `${n}%`} items={[{ label: "Terraces", value: 84 }, { label: "Courtyard", value: 78 }, { label: "Towers", value: 61 }]} className="py-3" />} onRun={() => (set("running"), setTimeout(() => set("done"), 2400))} onStop={() => set("ready")} /></AgentScope> } }
const page = `<!doctype html><html lang="en"><title>Harbour Library</title><style>body{margin:0;font:16px/1.5 system-ui;color:#0e0e0d}header{padding:48px 32px;background:#0e0e0d;color:#fff}h1{margin:0;font-size:44px;line-height:1}main{padding:32px;display:grid;gap:12px;max-width:560px}a{color:inherit}</style><header><h1>Harbour Library</h1><p>Opens on the quay in 2029</p></header><main><h2>A garden in the middle</h2><p>Four wings of books, and a reading hall that faces the water.</p><a href="#visit">Plan a visit</a></main></html>`
export const PageBeingBuilt: S = { render: () => <WebPreview className="max-w-3xl" title="Harbour Library, first page" html={page} height={340} logs={[{ level: "log", text: "Page ready in 42 ms" }, { level: "error", text: "hero.jpg was not found" }]} /> }
export const OneCall: S = { render: () => <SchemaDisplay className="max-w-2xl" method="POST" path="/projects/{project}/checks" description="Checks one sheet against the building code." parameters={[{ name: "project", type: "string", required: true, description: "The project's short name." }]} body={[{ name: "sheet", type: "string", required: true }, { name: "rules", type: "object", fields: [{ name: "edition", type: "number", description: "2024 when left out." }, { name: "sections", type: "string[]" }] }]} returns={[{ name: "remarks", type: "Remark[]", fields: [{ name: "section", type: "string" }, { name: "outcome", type: "\"meets\" | \"fails\" | \"unclear\"" }] }]} /> }
export const Settings: S = { render: () => <EnvironmentVariables className="max-w-xl" items={[{ name: "MODEL_SERVER_URL", value: "https://models.halden.example", required: true }, { name: "MODEL_SERVER_KEY", value: "not-a-real-key-14-6", required: true, note: "Lets agents change the shared model" }, { name: "WEATHER_FILE", required: true, note: "Needed for sun studies" }, { name: "MAIL_FROM" }]} /> }
export const Packages: S = { render: () => <div className="grid max-w-xl gap-3"><PackageInfo name="ifc-reader" from="2.4.1" to="3.0.0" change="updated" description="Reads building models." facts={["MIT", "48 kB", "Used in 6 files"]} warning="Version 3 names floors differently. Ida will change 6 files." /><PackageInfo name="sun-position" to="1.2.0" change="added" description="Where the sun stands at any hour." facts={["MIT", "3 kB"]} /></div> }
/** Move the boxes by hand or with the arrow keys. */
export const Workflow: S = {
  render: function W() {
    const [nodes, set] = React.useState<FlowNode[]>([
      { id: "change", title: "A sheet changes", note: "Ida saves it", x: 24, y: 120, media: <AgentAvatar agent={pixel} size={32} decorative />, state: "done" },
      { id: "check", title: "Check the code", note: "Vera, about a minute", x: 296, y: 120, media: <AgentAvatar agent={vera} size={32} decorative />, state: "working" },
      { id: "ask", title: "Ask a person", note: "When it is unclear", x: 592, y: 24, state: "idle" },
      { id: "areas", title: "Update the areas", note: "Bruno", x: 592, y: 216, media: <AgentAvatar agent={bruno} size={32} decorative />, state: "idle" },
      { id: "send", title: "Tell the consultants", note: "Omar, after your yes", x: 888, y: 120, media: <AgentAvatar agent={omar} size={32} decorative />, state: "waiting" },
    ])
    const [at, pick] = React.useState<string | null>("check")
    return <AgentScope agent={vera} className="grid gap-3"><Flow className="h-[23rem]" label="What happens when a sheet changes" nodes={nodes} value={at} onValueChange={pick} onNodeMove={(id, x, y) => set((n) => n.map((k) => (k.id === id ? { ...k, x, y } : k)))} edges={[{ from: "change", to: "check", live: true }, { from: "check", to: "ask", label: "Unclear" }, { from: "check", to: "areas", label: "Meets the rules" }, { from: "ask", to: "send" }, { from: "areas", to: "send" }]} /></AgentScope>
  },
}
export const MadePicture: S = {
  render: function G() {
    const [p, set] = React.useState(46)
    React.useEffect(() => {
      if (p >= 100 || p === 46) return
      const t = setTimeout(() => set(Math.min(100, p + 9)), 260)
      return () => clearTimeout(t)
    }, [p])
    return <AgentScope agent={suki} className="grid max-w-3xl gap-4"><div className="grid items-start gap-4 sm:grid-cols-2"><GeneratedImage alt="The quay at sunset, with the old warehouses" prompt="The quay in evening light" src={quay} ratio={3 / 2} onSave={() => {}} /><GeneratedImage alt="The quay in fog" prompt="The same quay in fog" progress={p} src={p >= 100 ? quay : undefined} ratio={3 / 2} /></div><Button size="sm" variant="outline" className="w-fit" onClick={() => set(1)}>Make it again</Button></AgentScope>
  },
}
