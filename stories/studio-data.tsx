import { nadia, bruno, pixel, omar, vera, suki } from "./cast"
import type { AdjacencyLink } from "@/components/troupe/adjacency-matrix"
import type { RoomLine } from "@/components/troupe/area-schedule"
import type { BackgroundRun } from "@/components/troupe/background-runs"
import type { PlannedChange } from "@/components/troupe/change-preview"
import type { RuleCheck } from "@/components/troupe/code-check"
import type { Connection } from "@/components/troupe/connections"
import type { Issue } from "@/components/troupe/issue-list"
import type { MaterialLine } from "@/components/troupe/material-list"
import type { MemoryItem } from "@/components/troupe/agent-memory"
import type { ResultItem } from "@/components/troupe/results"
import type { RunRecord } from "@/components/troupe/agent-operations"
import type { ScheduledRun } from "@/components/troupe/schedule"
import type { Sheet } from "@/components/troupe/sheet-set"
import type { StackBlock } from "@/components/troupe/stacking"
import type { SurfaceSpec } from "@/components/troupe/surface"
import type { TraceSpan } from "@/components/troupe/run-trace"
import type { TreeNode } from "@/components/troupe/tree"
import { MassingModel } from "@/components/troupe/massing-model"
import { court } from "./project"

export const results: ResultItem[] = [
  { id: "a", title: "Structure: 4 sections sent", outcome: "done" },
  { id: "b", title: "Daylight: 4 sections sent", outcome: "done" },
  { id: "c", title: "Fire safety: not sent", outcome: "failed", detail: "The mail server at fire-consult.example is not answering. The drawings are ready." },
]
export const planned: PlannedChange[] = [
  { id: "1", target: "Sheet A-301, roof line", before: "17.6 m", after: "14.6 m", reason: "Follows the new height rule." },
  { id: "2", target: "Sheet A-302, roof line", before: "17.6 m", after: "14.6 m" },
  { id: "3", target: "Sheet A-101, stair 2", before: "1.1 m wide", after: "1.4 m wide", reason: "240 people use it." },
  { id: "4", target: "Sheet A-105, fifth floor", before: "Reading rooms", reason: "There is no fifth floor any more.", permanent: true },
]
export const memory: MemoryItem[] = [
  { id: "1", text: "The client wants the reading hall to face the water.", source: "You said so on 4 December" },
  { id: "2", text: "Daylight counts more than floor area when the two pull apart.", source: "Worked out from your last three choices", unconfirmed: true },
  { id: "3", text: "Send drawings as PDF, never as links.", source: "You said so on 11 December" },
]
export const connections: Connection[] = [
  { id: "model", name: "Model server", status: "connected", access: "Reads and changes the shared model.", note: "Used 4 minutes ago.", usedBy: ["Ida", "Nadia"] },
  { id: "weather", name: "Weather files", status: "expired", access: "Reads sun and wind data.", note: "The licence ended yesterday.", usedBy: ["Suki"] },
  { id: "mail", name: "Studio mail", status: "failing", access: "Sends mail from studio@halden.example.", note: "No answer since 14:20.", usedBy: ["Omar"] },
  { id: "costs", name: "Cost database", status: "off", access: "Would read prices for materials." },
]
export const schedule: ScheduledRun[] = [
  { id: "1", agent: vera, task: "Check every changed sheet against the building code", when: "Every weekday at 7:30", next: "Tomorrow, 7:30", on: true, history: ["ok", "ok", "ok", "failed", "ok", "ok"], last: "Two new remarks on A-101." },
  { id: "2", agent: bruno, task: "Compare drawn areas with the brief", when: "Every Friday at 16:00", next: "Friday, 16:00", on: true, history: ["ok", "ok", "waiting"], last: "Waited two days for an answer." },
  { id: "3", agent: suki, task: "Run the daylight study again when the massing changes", when: "After each change to the model", on: false, history: ["ok", "failed"], last: "The weather file could not be opened." },
]
export const runs: BackgroundRun[] = [
  { id: "1", agent: pixel, state: "working", task: "Lower the roof line on every section", activity: "Editing sheet A-303", progress: 62 },
  { id: "2", agent: vera, state: "thinking", task: "Check stair widths on the ground floor", activity: "Reading section 4.2" },
  { id: "3", agent: omar, state: "done", task: "Tell the consultants about the change" },
]
export const trace: TraceSpan[] = [
  { id: "a", title: "Read the city notice", kind: "tool", start: 0, end: 1800, facts: ["2 pages"] },
  { id: "b", title: "Plan the study", kind: "model", start: 1800, end: 9200, facts: ["1,240 tokens", "$0.02"] },
  { id: "c", title: "Test 9 massing options", kind: "agent", start: 9200, end: 41000 },
  { id: "c1", title: "Build the volumes", kind: "tool", start: 9200, end: 18000, parent: "c" },
  { id: "c2", title: "Daylight for each option", kind: "tool", start: 18000, end: 41000, parent: "c", state: "error", facts: ["8 of 9 worked", "tried twice"] },
  { id: "d", title: "Ask which matters more, light or area", kind: "person", start: 41000, end: 96000 },
  { id: "e", title: "Write the comparison", kind: "model", start: 96000, end: 104500, facts: ["2,810 tokens", "$0.05"] },
]
export const checks: RuleCheck[] = [
  { id: "1", section: "Section 7.3", title: "Width of escape stairs", outcome: "fails", found: "1.1 m", asked: "1.4 m for more than 220 people", where: "A-101, stair 2", quote: "Stairs that serve more than 220 people shall be at least 1.4 m wide.", url: "https://example.org/rules/7-3", advice: "Moving the store wall by 30 cm is enough." },
  { id: "2", section: "Section 7.8", title: "Doors on escape routes open outwards", outcome: "fails", found: "Opens inwards", asked: "Opens in the direction of escape", where: "A-101, main door", url: "https://example.org/rules/7-8" },
  { id: "3", section: "Section 9.1", title: "Turning space in accessible toilets", outcome: "unclear", where: "A-101, toilet by the café", asked: "A free circle 1.5 m across", advice: "The door swing is not drawn, so the free circle can't be measured." },
  { id: "4", section: "Section 4.2", title: "Height of the building", outcome: "meets", found: "14.6 m", asked: "At most 15 m, plant included", where: "A-301" },
  { id: "5", section: "Section 5.5", title: "Distance to the neighbour", outcome: "meets", found: "8.2 m", asked: "At least 6 m" },
  { id: "6", section: "Section 7.1", title: "Two ways out of every floor", outcome: "meets", found: "Two on each floor" },
]
export const issues: Issue[] = [
  { guid: "i1", title: "Air duct runs through the beam over the reading hall", description: "The duct is 40 cm high and crosses beam B4 at its deepest point.", topic_type: "Clash", topic_status: "Open", priority: "High", assigned_to: "Structure", due_date: "2026-12-22", labels: ["Structure", "Ventilation"], snapshot: <MassingModel massing={court} label="Courtyard option, seen from the quay" cells={96} />, comments: [{ guid: "c1", author: "Vera", date: "2026-12-18", comment: "Found while comparing the two models. Lowering the ceiling by 15 cm would also solve it." }, { guid: "c2", author: "Lena Brandt", date: "2026-12-19", comment: "We can move the duct one bay to the north. Can ventilation confirm?" }] },
  { guid: "i2", title: "Stair 2 is narrower than the code asks for", topic_type: "Code", topic_status: "In progress", priority: "High", assigned_to: "Ida", due_date: "2027-01-08", labels: ["Architecture"], comments: [] },
  { guid: "i3", title: "Which stone for the ground floor?", topic_type: "Question", topic_status: "Open", priority: "Low", assigned_to: "Client", due_date: "2027-01-20" },
  { guid: "i4", title: "Lift overrun was above the height limit", topic_type: "Clash", topic_status: "Closed", priority: "Medium", assigned_to: "Ida" },
]
export const rooms: RoomLine[] = [
  { id: "1", group: "Reading", name: "Reading hall", count: 1, target: 1200, drawn: 1240 },
  { id: "2", group: "Reading", name: "Quiet rooms", count: 8, target: 45, drawn: 310 },
  { id: "3", group: "Reading", name: "Children's library", count: 1, target: 420, drawn: 426 },
  { id: "4", group: "Public", name: "Café", count: 1, target: 180, drawn: 178 },
  { id: "5", group: "Public", name: "Event hall", count: 1, target: 350, drawn: 430 },
  { id: "6", group: "Work", name: "Workshops", count: 4, target: 60, drawn: 236 },
  { id: "7", group: "Work", name: "Staff rooms", count: 6, target: 25 },
]
export const floors = [{ id: "3", name: "Third", capacity: 1300 }, { id: "2", name: "Second", capacity: 1600 }, { id: "1", name: "First", capacity: 1700 }, { id: "0", name: "Ground", capacity: 1700 }]
export const blocks: StackBlock[] = [
  { id: "a", name: "Quiet rooms", group: "Reading", area: 620, floor: "3" }, { id: "b", name: "Roof terrace room", group: "Public", area: 380, floor: "3" },
  { id: "c", name: "Reading hall", group: "Reading", area: 1240, floor: "2" }, { id: "d", name: "Book stacks", group: "Storage", area: 520, floor: "2" },
  { id: "e", name: "Children's library", group: "Reading", area: 640, floor: "1" }, { id: "f", name: "Workshops", group: "Work", area: 560, floor: "1" }, { id: "g", name: "Staff", group: "Work", area: 260, floor: "1" },
  { id: "h", name: "Entrance and café", group: "Public", area: 680, floor: "0" }, { id: "i", name: "Event hall", group: "Public", area: 430, floor: "0" }, { id: "j", name: "Deliveries", group: "Storage", area: 340, floor: "0" },
]
export const adjacentRooms = [{ id: "ent", name: "Entrance" }, { id: "cafe", name: "Café" }, { id: "kids", name: "Children's library" }, { id: "hall", name: "Reading hall" }, { id: "quiet", name: "Quiet rooms" }, { id: "event", name: "Event hall" }, { id: "del", name: "Deliveries" }]
export const links: AdjacencyLink[] = [
  { a: "ent", b: "cafe", want: "must", met: true }, { a: "ent", b: "kids", want: "good", met: true }, { a: "ent", b: "event", want: "must", met: true }, { a: "hall", b: "quiet", want: "must", met: false },
  { a: "kids", b: "quiet", want: "apart", met: true }, { a: "cafe", b: "event", want: "good", met: true }, { a: "quiet", b: "event", want: "apart", met: true }, { a: "cafe", b: "del", want: "good", met: false }, { a: "ent", b: "del", want: "apart", met: true },
]
const brick = "repeating-linear-gradient(0deg,#7c3f2c 0 1px,transparent 1px 8px),repeating-linear-gradient(90deg,#7c3f2c 0 1px,transparent 1px 16px),#a85a3f"
const timber = "repeating-linear-gradient(90deg,#9a7148 0 2px,#b98a5c 2px 11px)"
export const materials: MaterialLine[] = [
  { id: "1", use: "Front, upper floors", amount: 2100, chosen: "brick", choices: [{ id: "brick", name: "Fired brick", swatch: brick, carbon: 54, cost: 118, source: "EPD, 2024" }, { id: "timber", name: "Larch boards", swatch: timber, carbon: 9, cost: 132, source: "EPD, 2025" }, { id: "reuse", name: "Reclaimed brick", swatch: brick, carbon: 6, cost: 164 }] },
  { id: "2", use: "Floors", amount: 5400, chosen: "conc", choices: [{ id: "conc", name: "Concrete slab, 25 cm", swatch: "#a3a39d", carbon: 78, cost: 96, source: "EPD, 2024" }, { id: "clt", name: "Timber slab with screed", swatch: timber, carbon: 41, cost: 138, source: "EPD, 2024" }] },
  { id: "3", use: "Quay wall", amount: 160, chosen: "stone", choices: [{ id: "stone", name: "Local granite", swatch: "#6f7274" }] },
]
export const sheets: Sheet[] = [
  { id: "1", number: "A-101", title: "Ground floor", revision: "D", status: "draft", changed: "2026-12-29", by: "Ida" },
  { id: "2", number: "A-102", title: "First floor", revision: "C", status: "checked", changed: "2026-12-28", by: "Ida" },
  { id: "3", number: "A-103", title: "Second floor", revision: "C", status: "checked", changed: "2026-12-28", by: "Ida" },
  { id: "4", number: "A-105", title: "Fifth floor", revision: "B", status: "outdated", changed: "2026-11-30", by: "Lena" },
  { id: "5", number: "A-301", title: "Section through the garden", revision: "D", status: "issued", changed: "2026-12-29", by: "Ida" },
  { id: "6", number: "A-302", title: "Section through the reading hall", status: "draft" },
]
export const files: TreeNode[] = [
  { id: "plans", label: "Plans", children: [{ id: "A-101", label: "Ground floor", note: "A-101" }, { id: "A-102", label: "First floor", note: "A-102" }, { id: "A-103", label: "Second floor", note: "A-103" }] },
  { id: "sections", label: "Sections", children: [{ id: "A-301", label: "Garden", note: "A-301" }, { id: "A-302", label: "Reading hall", note: "A-302" }] },
  { id: "models", label: "Models", children: [{ id: "M-1", label: "Courtyard" }, { id: "M-2", label: "Towers" }] },
]
export const layers: TreeNode[] = [
  { id: "arch", label: "Architecture", children: [{ id: "walls", label: "Walls" }, { id: "doors", label: "Doors" }, { id: "stairs", label: "Stairs" }] },
  { id: "str", label: "Structure", children: [{ id: "cols", label: "Columns" }, { id: "beams", label: "Beams" }] },
  { id: "land", label: "Trees and paving" },
]
const at = (day: number, h: number, m: number) => `2026-12-${String(day).padStart(2, "0")}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`
export const records: RunRecord[] = [
  { id: "1", agent: nadia, task: "Rework the library under 15 metres", state: "waiting", started: at(29, 14, 2), took: 104, cost: 0.38 },
  { id: "2", agent: pixel, task: "Lower the roof line on every section", state: "working", started: at(29, 14, 26), cost: 0.52 },
  { id: "3", agent: suki, task: "Daylight study for the reading hall", state: "error", started: at(29, 13, 40), took: 48, cost: 0.09 },
  { id: "4", agent: vera, task: "Check every changed sheet", state: "done", started: at(29, 7, 30), took: 412, cost: 0.61 },
  { id: "5", agent: vera, task: "Check every changed sheet", state: "done", started: at(28, 7, 30), took: 388, cost: 0.57 },
  { id: "6", agent: bruno, task: "Work out how much floor area we lose", state: "done", started: at(28, 16, 12), took: 540, cost: 0.21 },
  { id: "7", agent: omar, task: "Tell the consultants about the change", state: "done", started: at(29, 14, 31), took: 190, cost: 0.14 },
]
export const costs = [["16", 1.2], ["17", 1.9], ["18", 1.4], ["19", 0.3], ["20", 0.2], ["21", 2.1], ["22", 2.6], ["23", 2.2], ["24", 0.4], ["25", 0], ["26", 0.1], ["27", 1.3], ["28", 1.9], ["29", 2.4]].map(([d, value]) => ({ label: `${d} Dec`, value: value as number }))
export const surface: SurfaceSpec = {
  root: "all",
  data: { best: { name: "Courtyard", area: "6,240 m²", height: "14.6 m" }, daylight: [{ label: "Terraces", value: 84 }, { label: "Courtyard", value: 78 }, { label: "Towers", value: 61 }] },
  nodes: [
    { id: "all", type: "column", children: ["h", "facts", "bars", "limit", "pick", "send"] },
    { id: "h", type: "heading", props: { text: "Before I draw the next round" } },
    { id: "facts", type: "grid", children: ["f1", "f2", "f3"] },
    { id: "f1", type: "metric", props: { label: "Best so far", value: { $: "best.name" } } }, { id: "f2", type: "metric", props: { label: "Floor area", value: { $: "best.area" } } }, { id: "f3", type: "metric", props: { label: "Height", value: { $: "best.height" } } },
    { id: "bars", type: "bars", props: { label: "Rooms with daylight, in percent", items: { $: "daylight" } } },
    { id: "limit", type: "number", props: { label: "Highest point to aim for", unit: "m", step: 0.5, min: 9, max: 15, value: 14.5 } },
    { id: "pick", type: "choice", props: { label: "What should I push further?", value: "light", options: [{ value: "light", label: "Daylight", description: "May cost some floor area" }, { value: "area", label: "Floor area" }] } },
    { id: "send", type: "button", props: { label: "Draw three more", action: "draw", main: true } },
  ],
}
