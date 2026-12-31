import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Check, Users } from "lucide-react"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Button } from "@/components/troupe/button"
import { DescriptionList } from "@/components/troupe/description-list"
import { DotText } from "@/components/troupe/dot-text"
import { Segmented } from "@/components/troupe/segmented"
import { Slider } from "@/components/troupe/slider"
import { Tide, TideWash } from "@/components/troupe/tide"
import { TideField } from "@/components/troupe/tide-field"
import { TONE_NAMES } from "@/lib/troupe/tones"
import { cast, nadia, omar, suki, vera } from "./cast"

const meta = { title: "Tide" } satisfies Meta
export default meta
type S = StoryObj

const card = "grid gap-5 rounded-lg border border-border bg-card p-5 text-card-foreground"
export const Turn: S = { name: "Ask, then answer", render: function R() {
  const [sent, set] = React.useState(false)
  return (
    <AgentScope agent={nadia} state={sent ? "done" : "waiting"} className="w-full max-w-md">
      <Tide of={sent ? "sent" : "ready"}>
        {sent ? (
          <div className={card}>
            <div className="grid justify-items-center gap-2 text-center"><span className="grid size-12 place-items-center bg-foreground text-background"><Check aria-hidden className="size-6" /></span><p className="text-sm text-quiet">Sheets A-101 to A-122</p><DotText rows={16} dot={3}>Sent 9:41</DotText></div>
            <DescriptionList items={[{ label: "Opened by", value: "Structure, fire safety" }, { label: "Still to answer", value: "Daylight" }]} />
            <Button variant="secondary" onClick={() => set(false)}>Take it back</Button>
          </div>
        ) : (
          <div className={card}>
            <div className="grid justify-items-center gap-2 text-center"><AgentAvatar agent={nadia} state="waiting" size={48} decorative /><p className="text-sm text-quiet">Nadia is ready to send</p><DotText rows={16} dot={3}>22 sheets</DotText></div>
            <DescriptionList items={[{ label: "To", value: "Three consultants" }, { label: "Size", value: "48 MB" }, { label: "They need it by", value: "Thursday, noon" }]} />
            <Button onClick={() => set(true)}>Send the set</Button>
          </div>
        )}
      </Tide>
    </AgentScope>
  )
} }
export const Row: S = { name: "In a row", render: function R() {
  const [inside, set] = React.useState(false)
  return (
    <AgentScope agent={suki} className="w-full max-w-md">
      <Tide of={inside ? "in" : "out"}>
        <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3 text-sm">
          <Users aria-hidden className="size-5 shrink-0" />
          <span className="grid min-w-0 flex-1"><span className="font-medium">{inside ? "You are in the review" : "Design review"}</span><span className="truncate text-quiet">{inside ? "4 people and 2 agents" : "Suki, Vera and Lena are waiting"}</span></span>
          <Button size="sm" variant={inside ? "secondary" : "primary"} onClick={() => set(!inside)}>{inside ? "Leave" : "Join"}</Button>
        </div>
      </Tide>
    </AgentScope>
  )
} }
export const Sides: S = { name: "From every side", render: function R() {
  const [from, set] = React.useState("start")
  const [n, next] = React.useState(0)
  return <AgentScope agent={cast[n % cast.length]} className="grid w-full max-w-lg gap-4"><Tide of={n} from={from as "start"}><div className="grid h-52 place-items-center rounded-lg bg-[#0e0e0d] text-[#f3f1ec]"><DotText rows={18} dot={5}>{cast[n % cast.length].name}</DotText></div></Tide><div className="flex flex-wrap items-center gap-3"><Segmented label="From" value={from} onValueChange={set} options={["start", "end", "top", "bottom", "center"].map((v) => ({ value: v, label: v }))} /><Button variant="outline" onClick={() => next(n + 1)}>Next agent</Button></div></AgentScope>
} }
export const Wash: S = { name: "The wave alone", render: function R() { const [n, set] = React.useState(0); return <AgentScope agent={vera} className="relative flex w-full max-w-md items-center justify-between gap-4 rounded-lg border border-border bg-card p-4 text-sm"><TideWash play={n} from="end" /><span className="relative font-medium">All 22 sheets are checked</span><Button size="sm" variant="outline" className="relative" onClick={() => set(n + 1)}>Check again</Button></AgentScope> } }

export const Field: S = { name: "Round something at work", render: function R() {
  const [level, set] = React.useState(0.7)
  return <AgentScope agent={omar} className="grid w-full max-w-lg gap-5"><div className="relative grid h-64 place-items-center rounded-lg border border-border bg-card"><TideField level={level} /><AgentAvatar agent={omar} state="thinking" size={112} decorative className="relative" /></div><Slider label="How high it stands" min={0} max={1} step={0.05} value={[level]} onValueChange={([v]) => set(v)} formatValue={(v) => `${Math.round(v * 100)}%`} /></AgentScope>
} }
export const Shapes: S = { name: "Five places to stand", render: () => <div className="grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-3">{(["edges", "center", "bottom", "top", "all"] as const).map((shape, i) => <AgentScope key={shape} agent={cast[i]} className="relative grid h-44 place-items-center overflow-hidden rounded-lg bg-[#0e0e0d] text-sm text-[#f3f1ec]"><TideField shape={shape} level={0.85} /><span className="relative bg-[#0e0e0d] px-2 py-1 first-letter:uppercase">{shape}</span></AgentScope>)}</div> }
export const Colours: S = { name: "Every agent's four colours", render: () => <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2">{TONE_NAMES.map((t) => <div key={t} className="relative h-28 overflow-hidden bg-[#0e0e0d]"><TideField shape="all" level={1} tone={t} speed={0.5} /><span className="absolute start-2 bottom-2 bg-[#0e0e0d] px-1.5 text-[13px] text-[#f3f1ec]">{t}</span></div>)}</div> }
