import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ARTWORKS, ILLUSTRATIONS } from "@/lib/troupe/art"
import { TONE_NAMES } from "@/lib/troupe/tones"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Artwork } from "@/components/troupe/artwork"
import { ArtworkStudio } from "@/components/troupe/artwork-studio"
import { Button } from "@/components/troupe/button"
import { Card } from "@/components/troupe/card"
import { Dimension } from "@/components/troupe/dimension"
import { DotLoader } from "@/components/troupe/dot-loader"
import { DotRipple } from "@/components/troupe/dot-ripple"
import { DotText } from "@/components/troupe/dot-text"
import { DrawingFrame } from "@/components/troupe/drawing-frame"
import { EmptyState } from "@/components/troupe/empty-state"
import { ExplodedView } from "@/components/troupe/exploded-view"
import { Illustration } from "@/components/troupe/illustration"
import { MassingModel } from "@/components/troupe/massing-model"
import { Notice } from "@/components/troupe/notice"
import { Pattern, PATTERNS } from "@/components/troupe/pattern"
import { Progress } from "@/components/troupe/progress"
import { Segmented } from "@/components/troupe/segmented"
import { Slider } from "@/components/troupe/slider"
import { Stamp } from "@/components/troupe/stamp"
import { cast, nadia, omar, pixel, suki, vera } from "./cast"
import { court, PlanDrawing } from "./project"

const meta = { title: "Illustrations and artworks" } satisfies Meta
export default meta
type S = StoryObj

export const Drawers: S = { name: "All sixteen", render: () => (
  <div className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-px">
    {ILLUSTRATIONS.map((name, i) => <AgentScope key={name} agent={cast[i % cast.length]} className="bg-[#0e0e0d] p-3 text-[#f3f1ec]"><Illustration name={name} size={176} frame="none" /><p className="pt-2 text-sm first-letter:uppercase">{name}</p></AgentScope>)}
  </div>
) }
export const Emptiness: S = { name: "On an empty page", render: () => (
  <AgentScope agent={pixel} className="max-w-xl">
    <EmptyState picture={<Illustration name="folder" size={216} rise />} title="No drawings yet" actions={<Button>Add a sheet</Button>}>Upload a PDF or a DWG, and Ida reads it while you go on.</EmptyState>
  </AgentScope>
) }
export const Moments: S = { name: "Good news and bad news", render: () => (
  <div className="grid max-w-4xl gap-4 sm:grid-cols-3">
    {([["done", vera, "Every sheet is checked", "Nothing left to do for today."], ["offline", omar, "You are not connected", "What you write is kept until you are."], ["locked", suki, "This project is private", "Ask Lena Brandt to let you in."]] as const).map(([name, agent, title, text]) => (
      <AgentScope key={name} agent={agent} asChild><Card className="grid content-start gap-3 overflow-hidden p-0"><Illustration name={name} size={320} className="w-full!" rise /><div className="px-4 pb-4"><h3 className="font-heading text-lg font-semibold">{title}</h3><p className="text-sm text-muted-foreground">{text}</p></div></Card></AgentScope>
    ))}
  </div>
) }
export const Small: S = { name: "As small as an icon", render: () => (
  <div className="grid max-w-lg gap-2">
    {(["upload", "chart", "talk"] as const).map((name, i) => <AgentScope key={name} agent={cast[i]} className="flex items-center gap-3 text-sm"><Illustration name={name} size={56} /><span>{["Upload a site survey", "See where the hours went", "Talk it through"][i]}</span></AgentScope>)}
  </div>
) }

export const Gallery: S = { name: "All eight kinds", render: () => (
  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
    {ARTWORKS.map((kind, i) => <figure key={kind}><Artwork kind={kind} seed="Harbour" ratio={1} tone={TONE_NAMES[(i * 5 + 1) % TONE_NAMES.length]} cells={150} /><figcaption className="pt-1.5 text-sm first-letter:uppercase">{kind}</figcaption></figure>)}
  </div>
) }
export const Alive: S = { name: "Water that moves", render: () => <Artwork kind="sun" seed="Harbour" tone="signal" ratio={21 / 9} cells={260} live label="A low sun over the water" /> }
export const Series: S = { name: "One word, one picture", render: () => (
  <div className="grid gap-2 sm:grid-cols-3">
    {["Courtyard", "Terraces", "Towers"].map((seed) => <figure key={seed}><Artwork kind="arches" seed={seed} tone="cobalt" ratio={4 / 5} cells={160} label={`Arches, drawn for ${seed}`} /><figcaption className="pt-1.5 text-sm">{seed}</figcaption></figure>)}
  </div>
) }
export const Covers: S = { name: "Covers for projects", render: () => (
  <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
    {([["Harbour Library", "waves", "glass"], ["Northern quarry", "terrain", "ochre"]] as const).map(([name, kind, tone]) => <Card key={name} className="overflow-hidden p-0"><Artwork kind={kind} seed={name} tone={tone} ratio={16 / 9} /><p className="px-4 py-3 font-medium">{name}</p></Card>)}
  </div>
) }

export const Studio: S = { name: "Make one", render: () => <ArtworkStudio defaultValue={{ kind: "arches", seed: "Harbour", tone: "signal", ratio: 0.8 }} /> }

export const Sampler: S = { name: "All twelve", render: () => (
  <div className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-3">{PATTERNS.map((name) => <figure key={name}><div className="relative h-32 border border-border"><Pattern name={name} className="text-foreground/45" /></div><figcaption className="pt-1.5 text-sm first-letter:uppercase">{name}</figcaption></figure>)}</div>
) }
export const Ground: S = { name: "Behind a heading", render: () => (
  <div className="relative overflow-hidden border border-border px-6 py-16 text-center"><Pattern name="grid" size={32} fade="bottom" /><h3 className="relative font-heading text-3xl font-semibold">Sheets for the council</h3><p className="relative pt-2 text-muted-foreground">Due on Friday at noon</p></div>
) }

export const Board: S = { name: "A departure board", render: function R() {
  const lines = ["Reading 12 sheets", "Measuring stair 2", "Writing to Lena", "Ready for you"]
  const [i, set] = React.useState(0)
  return <AgentScope agent={nadia} className="grid grid-cols-[minmax(0,1fr)] justify-items-start gap-5"><div className="max-w-full bg-[#0e0e0d] p-5 text-(--tone-tile)"><DotText rows={16} dot={4} board>{lines[i]}</DotText></div><Button variant="outline" onClick={() => set((i + 1) % lines.length)}>Next line</Button></AgentScope>
} }
export const Scripts: S = { name: "In any script", render: () => <div className="grid grid-cols-[minmax(0,1fr)] justify-items-start gap-6"><DotText>Troupe</DotText><DotText>مرحبا</DotText><DotText>建築</DotText></div> }

export const Rounds: S = { name: "All ten", render: () => (
  <div className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-6">{(["spiral", "rain", "ripple", "scan", "sweep", "orbit", "build", "voice", "cross", "chess"] as const).map((name, i) => <AgentScope key={name} agent={cast[i % cast.length]} className="grid justify-items-start gap-2.5 text-sm"><DotLoader name={name} size={48} label="" className="text-agent-ink" /><span className="first-letter:uppercase">{name}</span></AgentScope>)}</div>
) }
export const Waiting: S = { name: "In a place that waits", render: () => <AgentScope agent={suki} className="grid h-56 max-w-lg place-content-center justify-items-center gap-3 border border-dashed border-input text-sm"><DotLoader name="build" size={56} label="" className="text-agent-ink" /><p role="status">Suki is building the sun study</p></AgentScope> }

export const Water: S = { name: "Behind a call to act", render: () => (
  <AgentScope agent={vera} className="relative grid h-72 place-content-center justify-items-center gap-4 overflow-hidden border border-border text-center"><DotRipple className="text-agent-ink" /><h3 className="relative bg-background px-3 py-1 font-heading text-3xl font-semibold">Move over this</h3><Button className="relative">Start a project</Button></AgentScope>
) }

export const Apart: S = { name: "A building in layers", render: function R() {
  const [open, set] = React.useState(1)
  const plate = "size-full border border-foreground bg-background/90"
  return (
    <AgentScope agent={nadia} className="grid gap-10 overflow-hidden pt-16 pb-6">
      <ExplodedView
        label="Harbour Library, layer by layer" open={open} className="max-w-md"
        layers={[
          { id: "site", name: "Site", content: <div className={`relative ${plate}`}><Pattern name="hatch" size={14} /></div> },
          { id: "plan", name: "Ground floor", content: <div className={`overflow-hidden [&_svg]:h-full [&_svg]:w-full ${plate} bg-white!`}><PlanDrawing fixed /></div> },
          { id: "grid", name: "Columns", content: <div className="relative size-full"><Pattern name="plus" size={56} weight={2} className="text-agent-ink" /></div> },
          { id: "roof", name: "Roof", content: <div className="relative size-full border-2 border-agent-ink"><Pattern name="dots" size={12} className="text-agent-ink" /></div> },
        ]}
      />
      <div className="mx-auto w-full max-w-xs"><Slider label="How far apart" min={0} max={1} step={0.05} value={[open]} onValueChange={([v]) => set(v)} formatValue={(v) => (v === 0 ? "Closed" : `${Math.round(v * 100)}%`)} /></div>
    </AgentScope>
  )
} }

export const Approved: S = { name: "Decided", render: function R() {
  const [kind, set] = React.useState("good")
  return <div className="grid justify-items-start gap-6"><div className="relative w-full max-w-lg border border-border bg-card p-6"><p className="font-heading text-xl font-semibold">Sheet A-301, stair 2</p><p className="max-w-64 pt-1 text-sm text-muted-foreground">Handrails on both sides, 1.35 m clear.</p><div className="flex justify-end pt-6"><Stamp key={kind} kind={kind as "good"} detail="29 December, L. Brandt">{kind === "good" ? "Approved" : "Redo"}</Stamp></div></div><Segmented label="Decision" value={kind} onValueChange={set} options={[{ value: "good", label: "Approve" }, { value: "bad", label: "Send back" }]} /></div>
} }
export const Seals: S = { name: "Round ones", render: () => <AgentScope agent={omar} className="flex flex-wrap gap-8 p-4"><Stamp shape="round" detail="29 Dec 2026" tilt={12}>Received</Stamp><Stamp shape="round" kind="agent" detail="by Omar" tilt={-9}>Drafted</Stamp></AgentScope> }

export const SheetFrame: S = { name: "Round a plan", render: () => <DrawingFrame title="Ground floor" number="A-101" facts={[{ label: "Scale", value: "1:200" }, { label: "Date", value: "29 Dec 2026" }, { label: "Drawn by", value: "Ida" }]} className="max-w-3xl"><div className="bg-white p-4"><PlanDrawing fixed /></div></DrawingFrame> }
export const Print: S = { name: "Round an artwork", render: () => <DrawingFrame title="Study for a harbour" number="07" coordinates={false} facts={[{ label: "Grown from", value: "Harbour" }]} className="max-w-xl"><Artwork kind="contours" seed="Harbour" tone="verdigris" ratio={4 / 3} /></DrawingFrame> }

export const Measured: S = { name: "Round a model", render: () => <AgentScope agent={nadia}><Dimension width="42.6 m" height="14.8 m"><div className="w-64 max-w-full bg-[#0e0e0d] sm:w-80"><MassingModel massing={court} label="Courtyard" className="w-full" /></div></Dimension></AgentScope> }
export const MeasuredButton: S = { name: "Round a part of a screen", render: () => <div className="flex flex-wrap items-start gap-12"><Dimension width="116 px" height="36 px" ends="arrow"><Button>Add a sheet</Button></Dimension><Dimension width="240 px" ends="dot"><Progress label="Checked" value={62} className="w-60" /></Dimension></div> }
export const Fault: S = { name: "Beside a problem", render: () => <AgentScope agent={omar} className="flex max-w-xl flex-wrap items-center gap-4"><Illustration name="problem" size={120} label="A warning sign" /><Notice kind="error" title="The survey could not be read" className="min-w-60 flex-1">It has no scale. Add one, or upload another file.</Notice></AgentScope> }
