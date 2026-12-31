/**
 * What happens when the data is not what anyone planned for. These stories are not examples to copy.
 * They run through the same checks as all the others: no errors, no sideways scrolling, readable, usable by keyboard.
 */
import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import type { Agent } from "@/lib/troupe/agent"
import { AdjacencyMatrix } from "@/components/troupe/adjacency-matrix"
import { AgentIdentity } from "@/components/troupe/agent-identity"
import { AgentMemory } from "@/components/troupe/agent-memory"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Approval } from "@/components/troupe/approval"
import { AreaSchedule } from "@/components/troupe/area-schedule"
import { Attachments } from "@/components/troupe/attachments"
import { BackgroundRuns } from "@/components/troupe/background-runs"
import { ChangePreview } from "@/components/troupe/change-preview"
import { BarList } from "@/components/troupe/bar-list"
import { LineChart } from "@/components/troupe/line-chart"
import { CodeCheck } from "@/components/troupe/code-check"
import { CommandList } from "@/components/troupe/command"
import { Connections } from "@/components/troupe/connections"
import { DataTable } from "@/components/troupe/data-table"
import { DesignOptions } from "@/components/troupe/design-options"
import { ImageVariations } from "@/components/troupe/image-variations"
import { IssueList } from "@/components/troupe/issue-list"
import { MaterialList } from "@/components/troupe/material-list"
import { AgentMessage } from "@/components/troupe/agent-message"
import { UserMessage } from "@/components/troupe/user-message"
import { MessageParts } from "@/components/troupe/message-parts"
import { MissionControl } from "@/components/troupe/mission-control"
import { Plan } from "@/components/troupe/plan"
import { Queue } from "@/components/troupe/queue"
import { Response } from "@/components/troupe/response"
import { Results } from "@/components/troupe/results"
import { RunTrace } from "@/components/troupe/run-trace"
import { Schedule } from "@/components/troupe/schedule"
import { SheetSet } from "@/components/troupe/sheet-set"
import { Stacking } from "@/components/troupe/stacking"
import { StackTrace } from "@/components/troupe/stack-trace"
import { Surface } from "@/components/troupe/surface"
import { Tree } from "@/components/troupe/tree"

const meta: Meta = { title: "Stress" }
export default meta
type S = StoryObj

const LONG = "Donaudampfschifffahrtselektrizitätenhauptbetriebswerkbauunterbeamtengesellschaft"
const PATH = "/projects/2026/harbour-library/05_technical-design/drawings/exports/final/final-2/A-101_ground-floor_revision-D_checked_by_vera.pdf"
const long: Agent = { id: "long", name: `Nadia ${LONG}`, role: `${LONG} and everything that comes after it in a very long line`, avatar: "not.a.real.code.99" }
const amal: Agent = { id: "amal", name: "أمل", role: "تدرس خيارات الكتلة والارتفاع" }
const no = () => {}

/** One word that is longer than the screen, in every place where a name or a title can stand. */
export const LongWords: S = {
  render: () => (
    <AgentScope agent={long} className="grid max-w-md grid-cols-[minmax(0,1fr)] gap-6">
      <AgentIdentity agent={long} state="working" activity={`Reading ${PATH}`} />
      <UserMessage>{PATH}</UserMessage>
      <AgentMessage agent={long}><Response>{`Look at \`${PATH}\` and at ${LONG}.`}</Response></AgentMessage>
      <Approval title={`Send ${LONG} to everyone?`} reason={PATH} facts={[{ label: "To", value: PATH }]} approveLabel="Send" onDecide={no} />
      <Plan title={LONG} steps={[{ id: "1", title: PATH, note: LONG, status: "active" }]} onStepsChange={no} />
      <Results items={[{ id: "1", title: PATH, outcome: "failed", detail: LONG }]} onRetryFailed={no} />
      <ChangePreview title={LONG} changes={[{ id: "1", target: PATH, before: LONG, after: LONG, reason: PATH }]} onApply={no} onDecline={no} />
      <Attachments files={[{ id: "1", name: PATH.slice(1).replaceAll("/", "_"), size: 12 }, { id: "2", name: "a", error: PATH }]} onRemove={no} onRetry={no} />
      <Queue items={[{ id: "1", text: PATH }, { id: "2", text: LONG }]} onItemsChange={no} onSendNow={no} />
      <Tree label="Files" defaultOpen={["a"]} nodes={[{ id: "a", label: PATH, note: "1,204", children: [{ id: "b", label: LONG }] }]} />
    </AgentScope>
  ),
}
export const LongWordsInTheStudio: S = {
  render: () => (
    <AgentScope agent={long} className="grid max-w-3xl grid-cols-[minmax(0,1fr)] gap-8">
      <DesignOptions label="Options" options={[{ value: "a", name: LONG, note: PATH, recommended: true, massing: "blocks", facts: [{ label: LONG, value: LONG, meets: false }] }]} value="a" />
      <CodeCheck title={LONG} basis={PATH} checks={[{ id: "1", section: LONG, title: LONG, outcome: "fails", found: PATH, asked: LONG, where: PATH, quote: PATH }]} onShow={no} />
      <Stacking floors={[{ id: "1", name: LONG, capacity: 10 }]} blocks={[{ id: "a", name: LONG, group: LONG, area: 5000, floor: "1" }, { id: "b", name: "Tiny", group: "Other", area: 1, floor: "1" }]} onMove={no} />
      <AdjacencyMatrix rooms={[{ id: "a", name: LONG }, { id: "b", name: PATH }, { id: "c", name: "C" }]} links={[]} onLinkChange={no} />
      <Connections items={[{ id: "1", name: LONG, status: "failing", access: PATH, note: LONG }]} onConnect={no} onDisconnect={no} />
      <MaterialList lines={[{ id: "1", use: PATH, amount: 1e7, chosen: "gone", choices: [{ id: "a", name: LONG, swatch: "#888", carbon: 1e5, cost: 1e6 }, { id: "b", name: PATH, swatch: "#444" }] }]} onChoose={no} />
    </AgentScope>
  ),
}
/** Nothing there yet, everywhere at once. Each part says so, or stays away. */
export const NothingYet: S = {
  render: () => (
    <AgentScope className="grid max-w-3xl grid-cols-[minmax(0,1fr)] gap-6">
      <DataTable label="Rooms" rows={[] as { name: string }[]} rowId={(r) => r.name} columns={[{ key: "name", header: "Room", sort: (r) => r.name }, { key: "area", header: "Area" }]} selected={[]} onSelectedChange={no} />
      <DataTable label="Rooms on their way" loading rows={[] as { name: string }[]} rowId={(r) => r.name} columns={[{ key: "name", header: "Room" }, { key: "area", header: "Area" }]} />
      <LineChart label="Cost per day" points={[]} /><LineChart label="One day only" points={[{ label: "Today", value: 0 }]} /><BarList label="Nothing" items={[{ label: "Zero", value: 0 }]} />
      <CodeCheck title="No rules" basis="nothing" checks={[]} /><IssueList issues={[]} onChange={no} /><AreaSchedule rooms={[]} /><Schedule runs={[]} onToggle={no} />
      <AgentMemory items={[]} onItemsChange={no} /><RunTrace spans={[]} /><Results items={[]} /><SheetSet sheets={[]} onIssue={no} /><Queue items={[]} onItemsChange={no} /><BackgroundRuns runs={[]} onOpen={no} /><Attachments files={[]} />
      <ImageVariations items={[]} value={null} onValueChange={no} /><AdjacencyMatrix rooms={[]} links={[]} /><Stacking floors={[{ id: "1", name: "First", capacity: 0 }]} blocks={[]} onMove={no} /><MissionControl fleet={[]} onOpen={no} /><CommandList label="Search" items={[]} onSelect={no} />
    </AgentScope>
  ),
}
/** Tool results and descriptions that break the rules: loops, missing pieces, wrong kinds, scripts in links. */
export const BrokenData: S = {
  render: () => (
    <AgentScope className="grid max-w-2xl grid-cols-[minmax(0,1fr)] gap-6">
      <MessageParts parts={[{ type: "tool-options", toolCallId: "1", state: "output-available", output: null }, { type: "something-new" }, { type: "text", text: "The rest of the reply is still here." }]} tools={{ options: { title: () => "Options", render: (p) => <p>{(p.output as { rows: string[] }).rows.length} options</p> } }} />
      <Surface label="A loop" spec={{ root: "a", nodes: [{ id: "a", type: "column", children: ["b", "gone"] }, { id: "b", type: "column", children: ["a", "c", "d", "e", "f", "g"] }, { id: "c", type: "hologram" }, { id: "d", type: "heading", props: {} }, { id: "e", type: "link", props: { text: "Not a link", url: "javascript:alert(1)" } }, { id: "f", type: "table", props: { label: "Odd rows", columns: [{ key: "x", header: "X" }], rows: [{ x: 1 }, null, 7, {}] } }, { id: "g", type: "text", props: { text: "This part is fine." } }] }} />
      <Surface label="Still arriving" streaming spec={{ root: "a", nodes: [{ id: "a", type: "column", children: ["b", "c"] }, { id: "b", type: "text", props: { text: "The first line is here." } }] }} />
      <Surface label="No description at all" spec={{} as never} />
      <RunTrace label="Parents that don't exist" now={5000} spans={[{ id: "a", title: "Its own parent", parent: "a", start: 0, end: 10 }, { id: "b", title: "Lost its parent", parent: "zzz", start: 20 }, { id: "c", title: "One half of a circle", parent: "d", start: 30, end: 4000 }, { id: "d", title: "The other half", parent: "c", start: 40, end: 50 }]} />
      <StackTrace trace="Something happened, and nobody knows where" />
      <ImageVariations items={[{ id: "a", label: "From b", from: "b", picture: <span /> }, { id: "b", label: "From a", from: "a", picture: <span /> }]} value="a" onValueChange={no} />
      <Response>{"| A | B |\n| --- |\n| 1 |\n\n<script>alert(1)</script>\n\n[link](javascript:alert(1))\n\n```\nnever closed"}</Response>
    </AgentScope>
  ),
}
/** Four hundred rows and two thousand commands. */
export const ManyRows: S = {
  render: function M() {
    const rows = React.useMemo(() => Array.from({ length: 400 }, (_, i) => ({ id: `${i}`, name: `Room ${i + 1}`, area: (i * 37) % 211 })), [])
    const [sel, set] = React.useState<string[]>([])
    return <div className="grid max-w-3xl gap-6"><DataTable label="All rooms" className="max-h-96" rows={rows} rowId={(r) => r.id} selected={sel} onSelectedChange={set} columns={[{ key: "name", header: "Room", sort: (r) => r.name }, { key: "area", header: "Area", align: "end", sort: (r) => r.area }]} /><CommandList className="h-72 border border-border" label="Search everything" onSelect={no} items={Array.from({ length: 2000 }, (_, i) => ({ value: `${i}`, label: `Command ${i + 1}`, group: `Group ${i % 7}` }))} /></div>
  },
}
/** Arabic words between Latin ones. */
export const TwoScripts: S = {
  render: () => (
    <AgentScope agent={amal} className="grid max-w-md grid-cols-[minmax(0,1fr)] gap-6">
      <AgentIdentity agent={amal} state="waiting" activity="تنتظر قرارك" />
      <UserMessage>هل يمكن أن تبقى المكتبة تحت 15 m؟</UserMessage>
      <Results items={[{ id: "1", title: "أُرسلت المخططات A-101 و A-102", outcome: "done" }, { id: "2", title: "لم تُرسل A-301", outcome: "failed", detail: "الخادم لا يستجيب." }]} onRetryFailed={no} />
      <Tree label="الملفات" defaultOpen={["a"]} nodes={[{ id: "a", label: "المساقط", children: [{ id: "b", label: "الدور الأرضي", note: "A-101" }] }]} />
    </AgentScope>
  ),
}
