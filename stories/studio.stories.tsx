import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Button } from "@/components/troupe/button"
import { DesignOptions } from "@/components/troupe/design-options"
import { DitherField } from "@/components/troupe/dither"
import { DrawingReview } from "@/components/troupe/drawing-review"
import { MassingModel } from "@/components/troupe/massing-model"
import { SunStudy } from "@/components/troupe/sun-study"
import { SelectionFrame } from "@/components/troupe/selection-frame"
import { AdjacencyMatrix } from "@/components/troupe/adjacency-matrix"
import { AreaSchedule } from "@/components/troupe/area-schedule"
import { CodeCheck } from "@/components/troupe/code-check"
import { DrawingCompare } from "@/components/troupe/drawing-compare"
import { ImageVariations, type Variation } from "@/components/troupe/image-variations"
import { IssueList } from "@/components/troupe/issue-list"
import { MaterialList } from "@/components/troupe/material-list"
import { SheetSet } from "@/components/troupe/sheet-set"
import { SheetViewer } from "@/components/troupe/sheet-viewer"
import { Stacking } from "@/components/troupe/stacking"
import { bruno, nadia, omar, pixel, suki, vera } from "./cast"
import { adjacentRooms, blocks, checks, floors, issues, links, materials, rooms, sheets } from "./studio-data"
import { court, options, PlanDrawing, redlines, terraces, towers } from "./project"

const meta: Meta = { title: "Studio" }
export default meta
type S = StoryObj

/** The agent suggests and measures. A person chooses. */
export const Options: S = { render: function O() { const [v, set] = React.useState("court"); return <AgentScope agent={nadia} className="max-w-5xl"><DesignOptions label="Massing options" options={options} value={v} onValueChange={set} /></AgentScope> } }
/** Remarks on a sheet. Frames and list lead to each other. */
export const Review: S = { render: function R() { const [marks, set] = React.useState(redlines); return <AgentScope agent={vera} className="max-w-5xl"><DrawingReview sheet="A-101 Ground floor" drawing={<PlanDrawing />} redlines={marks} onDecide={(id, decision) => set(marks.map((m) => (m.id === id ? { ...m, decision } : m)))} /></AgentScope> } }
/** Shadows follow the real position of the sun across the day. */
export const Sun: S = { render: () => <AgentScope agent={suki} className="max-w-md"><SunStudy massing={court} name="Courtyard" defaultHour={16} /></AgentScope> }
export const Turntable: S = { render: () => <AgentScope agent={nadia} className="max-w-md"><MassingModel massing={towers} label="Three towers on a shared base, turning slowly" spin /></AgentScope> }
/** The same model as a progress bar: the building stands as high as the work has come. */
export const BuiltUp: S = {
  render: function B() {
    const [n, set] = React.useState(0.45)
    return <AgentScope agent={nadia} className="grid max-w-md gap-3"><MassingModel massing={court} label={`Courtyard, ${Math.round(n * 100)}% built`} standing={n} /><Button variant="outline" size="sm" className="justify-self-start" onClick={() => set(n >= 1 ? 0.1 : Math.min(1, n + 0.15))}>{n >= 1 ? "Start over" : "Add a storey"}</Button></AgentScope>
  },
}
/** Always means the same thing: this is what we are talking about. A marching line means that work is going on inside. */
export const Frame: S = { render: () => <AgentScope agent={nadia} className="flex flex-wrap gap-12 p-8"><SelectionFrame label="Wing B" note="14.6 m" className="w-44"><MassingModel massing={court} label="Courtyard" cells={80} /></SelectionFrame><SelectionFrame live label="Working here" className="grid h-34 w-44 place-items-center bg-muted text-sm">Any content</SelectionFrame></AgentScope> }
export const Dots: S = { render: () => <AgentScope agent={nadia} className="grid max-w-3xl gap-4 sm:grid-cols-2">{(["corners", "bottom", "top", "end"] as const).map((from) => <div key={from} className="dark relative grid h-44 place-items-center bg-background text-sm text-foreground"><DitherField from={from} live className="text-agent" /><span className="relative bg-background px-2 py-1 capitalize">{from}</span></div>)}</AgentScope> }

/** Every rule names its section and its place. What the agent can't tell goes to a person. */
export const Compliance: S = { render: function C() { const [list, set] = React.useState(checks); return <AgentScope agent={vera} className="max-w-3xl"><CodeCheck title="Ground floor" basis="City building code 2024" checks={list} onShow={() => {}} onSettle={(id, outcome) => set(list.map((c) => (c.id === id ? { ...c, settled: { by: "you", outcome } } : c)))} /></AgentScope> } }
/** The fields are those of a BCF topic, so issues can travel to and from BIM programs. */
export const Issues: S = { render: function I() { const [list, set] = React.useState(issues); return <AgentScope agent={vera} className="max-w-5xl"><IssueList issues={list} today={new Date("2026-12-29T12:00:00")} people={["Structure", "Ida", "Client", "Ventilation"]} onChange={(guid, change) => set(list.map((i) => (i.guid === guid ? { ...i, ...change } : i)))} onComment={(guid, comment) => set(list.map((i) => (i.guid === guid ? { ...i, comments: [...(i.comments ?? []), { guid: String(Math.random()), author: "You", date: "2026-12-29", comment }] } : i)))} /></AgentScope> } }
/** Red is only in the old sheet, blue only in the new one. Where they agree the line is dark. */
export const Revisions: S = { render: () => <AgentScope agent={pixel} className="max-w-3xl"><DrawingCompare sheet="A-101 Ground floor" before={{ label: "revision C", drawing: <PlanDrawing /> }} after={{ label: "revision D", drawing: <PlanDrawing fixed /> }} changes={[{ id: "1", title: "Stair 2 is 1.4 m wide instead of 1.1 m", at: [8, 58, 15, 27] }, { id: "2", title: "The main door opens outwards", at: [43, 74, 14, 20] }, { id: "3", title: "The workshop has a window to the north", at: [70, 12, 21, 8] }]} /></AgentScope> }
export const LookClosely: S = { render: () => <SheetViewer className="h-[30rem] max-w-3xl" label="A-101 Ground floor" defaultZoom={1.4}><div className="bg-white text-[#0e0e0d]"><PlanDrawing /></div></SheetViewer> }
/** The brief against the drawing. Change a number and the totals follow. */
export const Areas: S = { render: function A() { const [list, set] = React.useState(rooms); return <AgentScope agent={bruno} className="max-w-4xl"><AreaSchedule rooms={list} onRoomChange={(id, change) => set(list.map((r) => (r.id === id ? { ...r, ...change } : r)))} /></AgentScope> } }
export const Floors: S = { render: function F() { const [list, set] = React.useState(blocks); return <AgentScope agent={nadia} className="max-w-3xl"><Stacking label="What goes on which floor" floors={floors} blocks={list} onMove={(id, floor) => set(list.map((b) => (b.id === id ? { ...b, floor } : b)))} /></AgentScope> } }
export const Neighbours: S = { render: function N() { const [list, set] = React.useState(links); return <AgentScope agent={nadia} className="max-w-xl"><AdjacencyMatrix rooms={adjacentRooms} links={list} onLinkChange={(a, b, want) => set([...list.filter((l) => !((l.a === a && l.b === b) || (l.a === b && l.b === a))), { a, b, want }])} /></AgentScope> } }
const shots: Variation[] = [
  { id: "1", label: "Morning, from the quay", picture: <MassingModel massing={court} label="" hour={8.5} cells={96} className="h-full" /> },
  { id: "2", label: "Afternoon", from: "1", kept: true, picture: <MassingModel massing={court} label="" hour={15} cells={96} className="h-full" /> },
  { id: "3", label: "Late sun, turned", from: "2", picture: <MassingModel massing={terraces} label="" hour={16.8} turn={40} cells={96} className="h-full" /> },
  { id: "4", label: "With towers", from: "2", progress: 45 },
  { id: "5", label: "In fog", from: "2", error: "The picture came out empty." },
]
/** Where each picture came from stays visible, so nobody loses a good one. */
export const Pictures: S = { render: function P() { const [list, set] = React.useState(shots); const [v, pick] = React.useState<string | null>("3"); return <AgentScope agent={suki} className="max-w-3xl"><ImageVariations items={list} value={v} onValueChange={pick} onKeep={(id, kept) => set(list.map((i) => (i.id === id ? { ...i, kept } : i)))} onRetry={(id) => set(list.map((i) => (i.id === id ? { ...i, error: undefined, progress: 10 } : i)))} onVary={(id, wish) => set([...list, { id: `${list.length + 1}`, label: wish || "Another one", from: id, progress: 5 }])} /></AgentScope> } }
/** Carbon and price for the amount that is really used, and what a swap would change. */
export const Materials: S = { render: function M() { const [list, set] = React.useState(materials); return <AgentScope agent={bruno} className="max-w-2xl"><MaterialList lines={list} onChoose={(line, chosen) => set(list.map((l) => (l.id === line ? { ...l, chosen } : l)))} /></AgentScope> } }
export const SheetIndex: S = { render: () => <AgentScope agent={omar} className="max-w-3xl"><SheetSet sheets={sheets} onOpen={() => {}} onIssue={() => {}} /></AgentScope> }
