/** Sample data for the applications: one week in the same small studio. All names and numbers are made up. */
import { FileText, GitBranch, Mail, MessageCircleQuestion, Ruler, Sun, Timer, Upload } from "lucide-react"
import type { AgentSetup } from "@/components/troupe/agent-studio"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import type { DeskDecision } from "@/components/troupe/approval-desk"
import { BarList } from "@/components/troupe/bar-list"
import type { ControlledAgent } from "@/components/troupe/control-room"
import type { DataAnswer } from "@/components/troupe/data-desk"
import { Diff } from "@/components/troupe/diff"
import { DonutChart } from "@/components/troupe/donut-chart"
import type { FlowNode } from "@/components/troupe/flow"
import type { LibrarySource } from "@/components/troupe/knowledge-library"
import { QuotedMessage } from "@/components/troupe/quoted-message"
import type { InspectedRun } from "@/components/troupe/run-inspector"
import type { InboxMessage } from "@/components/troupe/shared-inbox"
import type { ResearchSource } from "@/components/troupe/research-desk"
import { bruno, nadia, omar, permissions, pixel, suki, vera } from "./cast"
import { PlanDrawing } from "./project"

/* control */
export const controlled: ControlledAgent[] = [
  { agent: nadia, state: "working", task: "Nine options under 15 metres", activity: "Testing 6 of 9", progress: 64, elapsed: "4 min", autonomy: "ask-changes", spent: 0.38, limit: 2, steps: [{ id: "1", title: "Read the new height limit", state: "done", when: "14:20" }, { id: "2", title: "Drew nine options", state: "done", when: "14:22" }, { id: "3", title: "Testing daylight in each one", state: "working", when: "now" }] },
  { agent: vera, state: "waiting", task: "Every stair against the new code", activity: "Which edition counts?", progress: 40, elapsed: "11 min", autonomy: "ask-all", spent: 0.61, limit: 1.5, steps: [{ id: "1", title: "Found section 7.3 in two editions", state: "done", when: "14:12" }, { id: "2", title: "Which edition counts for this permit?", state: "waiting", when: "14:15" }] },
  { agent: pixel, state: "working", task: "Lower the roof line on every section", activity: "Sheet 9 of 14", progress: 62, elapsed: "6 min", autonomy: "auto", spent: 0.52, limit: 3, steps: [{ id: "1", title: "Lowered the roof on A-201 to A-208", state: "done", when: "14:19" }, { id: "2", title: "Working on A-301", state: "working", when: "now" }] },
  { agent: suki, state: "error", task: "Sun in the reading hall", activity: "The weather file won't open", progress: 20, elapsed: "2 min", autonomy: "auto", spent: 0.09, limit: 1, steps: [{ id: "1", title: "Asked for the weather file", state: "error", when: "14:23" }] },
  { agent: omar, state: "speaking", task: "Letters to three consultants", activity: "Writing letter 2 of 3", progress: 48, elapsed: "3 min", autonomy: "ask-changes", spent: 0.14, limit: 1, steps: [{ id: "1", title: "Letter to the engineer", state: "done", when: "14:21" }, { id: "2", title: "Letter to fire safety", state: "speaking", when: "now" }] },
  { agent: bruno, state: "idle", task: "Nothing to do", elapsed: "", autonomy: "suggest", spent: 0, limit: 2, steps: [{ id: "1", title: "Finished the area schedule", state: "done", when: "13:50" }] },
]
export const log = [
  { id: "l5", time: "14:24", name: "Ida", text: "finished sheet A-208" },
  { id: "l4", time: "14:23", name: "Suki", text: "couldn't open the weather file" },
  { id: "l3", time: "14:22", name: "Nadia", text: "dropped the option with two towers" },
  { id: "l2", time: "14:21", name: "Omar", text: "wrote to the engineer" },
]

/* numbers */
const day = (i: number) => `${i + 16} Dec`
export const work = { label: "Tasks finished", series: ["Ida", "Vera", "Omar"], points: Array.from({ length: 14 }, (_, i) => ({ label: day(i), values: [14 + ((i * 7) % 9) + i, 9 + ((i * 5) % 7), 5 + ((i * 3) % 6)] })) }
const busy = (r: number, i: number) => Math.max(0, Math.round(22 * Math.exp(-((i - 3 - (r % 2)) ** 2) / 9) + 14 * Math.exp(-((i - 8) ** 2) / 5) - r * 2))
export const hours = { label: "When people ask", columns: ["7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "17", "18"], rows: ["Mon", "Tue", "Wed", "Thu", "Fri"].map((label, r) => ({ label, values: Array.from({ length: 12 }, (_, i) => busy(r, i)) })) }
export const kpis = [
  { label: "Tasks finished", value: "482", change: { text: "12% more", direction: "up" as const, good: true }, days: [22, 25, 24, 28, 27, 31, 33, 32, 37, 35, 39, 42, 41, 46] },
  { label: "Yes at the first try", value: "81%", change: { text: "3 points up", direction: "up" as const, good: true }, days: [74, 75, 73, 76, 78, 77, 78, 80, 79, 81, 80, 82, 81, 81] },
  { label: "Waited for a person", value: "38 min", change: { text: "9 min more", direction: "up" as const, good: false }, days: [24, 22, 26, 25, 28, 27, 30, 29, 33, 31, 35, 34, 37, 38] },
  { label: "Cost of a task", value: "$0.31", change: { text: "As before", direction: "same" as const }, days: [31, 32, 30, 31, 31, 33, 30, 31, 32, 31, 30, 31, 31, 31] },
]
export const findings = [
  { id: "wait", text: "Agents now wait longer for you than they work. Most of it is on Tuesdays, before noon.", action: "See what waited" },
  { id: "vera", text: "Vera asks which edition of the code counts in one run out of five. One line in her instructions would settle it.", action: "Add the line" },
  { id: "ida", text: "Ida finished 142 drawings, the most so far, and none had to be redone." },
]
export const outcomes = [{ label: "Finished alone", value: 312 }, { label: "Finished with your help", value: 124 }, { label: "Stopped by you", value: 28 }, { label: "Failed", value: 18 }]
export const stops = [{ label: "Waited for an answer", value: 64 }, { label: "A file would not open", value: 21 }, { label: "Reached its limit", value: 12 }, { label: "Two sources disagreed", value: 9 }]
export const ranking = { label: "Who finished most", entries: [{ id: "ida", name: "Ida", agent: pixel, score: 142, was: 2 }, { id: "vera", name: "Vera", agent: vera, score: 118, was: 1 }, { id: "nadia", name: "Nadia", agent: nadia, score: 96, was: 3 }, { id: "omar", name: "Omar", agent: omar, score: 71, was: 5 }, { id: "suki", name: "Suki", agent: suki, score: 55, was: 4 }] }

/* money */
export const spending = [{ agent: pixel, spent: 86.4, limit: 95 }, { agent: nadia, spent: 61.2, limit: 90 }, { agent: vera, spent: 38.7, limit: 60 }, { agent: omar, spent: 21.3, limit: 30 }, { agent: bruno, spent: 9.1, limit: 25 }]
export const perDay = { label: "Spent each day", points: [4.1, 6.2, 5.8, 9.4, 7.2, 1.1, 0.8, 8.9, 10.2, 11.8, 9.7, 12.4, 1.9, 1.2, 10.8, 13.1].map((value, i) => ({ label: `${i + 13} Dec`, value })), limit: { value: 12, label: "Comfortable, $12" } }
export const uses = [{ id: "a", label: "Reading drawings", value: 82, group: "Reading" }, { id: "b", label: "Reading rules", value: 31, group: "Reading" }, { id: "c", label: "Drawing options", value: 48, group: "Making" }, { id: "d", label: "Letters", value: 17, group: "Making" }, { id: "e", label: "Checking its own work", value: 26, group: "Checking" }, { id: "f", label: "Trying again", value: 12.7, group: "Checking" }]
export const dearest = [
  { id: "1", task: "Nine options under 15 metres", agent: nadia, when: "28 December", cost: 6.42, why: "Tried 31 forms" },
  { id: "2", task: "Lower the roof on every section", agent: pixel, when: "29 December", cost: 4.18, why: "14 large drawings" },
  { id: "3", task: "Every stair against the code", agent: vera, when: "27 December", cost: 3.77, why: "Read two editions" },
  { id: "4", task: "Letters about the new height", agent: omar, when: "26 December", cost: 0.94, why: "Three languages" },
]

/* one agent */
export const setup: AgentSetup = {
  instructions: "Check every sheet against the city's building code.\nUse the 2026 edition. Use 2024 only when the permit was asked for before March.\nSay which section you mean, and how much is missing in centimetres.\nWhen two sources disagree, stop and ask.",
  skills: ["Stairs", "Ways out", "Heights"], model: "careful", autonomy: "ask-changes", tools: permissions.slice(0, 3), cost: 1.5, minutes: 20,
}
export const models = [{ value: "swift", label: "Swift", description: "Short questions, answers at once" }, { value: "careful", label: "Careful", description: "Checks its own work" }]

/* a flow */
export const flowNodes: FlowNode[] = [
  { id: "save", title: "A sheet is saved", note: "Sets it off", x: 24, y: 150, state: "done", media: <Upload aria-hidden className="size-4" /> },
  { id: "check", title: "Check the code", note: "Vera, about a minute", x: 280, y: 150, state: "working", media: <AgentAvatar agent={vera} size={32} decorative /> },
  { id: "ask", title: "Ask a person", note: "When it is unclear", x: 536, y: 40, media: <MessageCircleQuestion aria-hidden className="size-4" /> },
  { id: "area", title: "Update the areas", note: "Bruno", x: 536, y: 250, media: <AgentAvatar agent={bruno} size={32} decorative /> },
  { id: "tell", title: "Write to the engineer", note: "Omar, after your yes", x: 792, y: 150, media: <AgentAvatar agent={omar} size={32} decorative /> },
]
export const flowEdges = [{ from: "save", to: "check", live: true }, { from: "check", to: "ask", label: "Unclear" }, { from: "check", to: "area", label: "Meets the code" }, { from: "ask", to: "tell" }, { from: "area", to: "tell" }]
export const flowSteps = [
  { title: "Sets it off", items: [{ id: "file", label: "A file is saved", icon: <FileText aria-hidden /> }, { id: "time", label: "At a time", icon: <Timer aria-hidden /> }, { id: "mail", label: "A letter arrives", icon: <Mail aria-hidden /> }] },
  { title: "Agents", items: [{ id: "vera", label: "Vera checks", icon: <Ruler aria-hidden /> }, { id: "suki", label: "Suki studies the sun", icon: <Sun aria-hidden /> }] },
  { title: "In between", items: [{ id: "ask", label: "Ask a person", icon: <MessageCircleQuestion aria-hidden /> }, { id: "split", label: "Two ways", icon: <GitBranch aria-hidden /> }] },
]
export const flowRuns = [{ id: "3", when: "14:24", what: "A-208, Section through the garden", state: "working" as const }, { id: "2", when: "14:02", what: "A-101, Ground floor", state: "done" as const, took: "1 min 12 s" }, { id: "1", when: "13:40", what: "A-401, Stair 2", state: "waiting" as const, took: "11 min" }]

/* runs */
export const inspected: InspectedRun[] = [
  { id: "r1", title: "Check stair 2 against the code", agent: vera, state: "error", when: "today, 14:12", took: "1 min 45 s", problem: { title: "The drawing server stopped answering after 30 seconds", text: "Vera read the plan but not the section. Running it again usually helps; the plan does not have to be read twice." },
    spans: [{ id: "a", title: "Read sheet A-401", kind: "tool", start: 0, end: 4200, state: "done", facts: ["2.1 MB"] }, { id: "b", title: "Find the rule for 180 people", kind: "model", start: 4200, end: 19000, state: "done", facts: ["1,240 tokens", "$0.02"] }, { id: "c", title: "Ask which edition counts", kind: "person", start: 19000, end: 71000, state: "done", facts: ["Lena, 52 s"] }, { id: "d", title: "Read section B-B", kind: "tool", start: 71000, end: 101000, state: "error", facts: ["No answer"] }, { id: "e", title: "Say what is known", kind: "model", start: 101000, end: 105000, state: "done", facts: ["310 tokens"] }],
    facts: [{ label: "Version", value: "Vera 3" }, { label: "Thinks with", value: "Careful" }, { label: "Cost", value: "$0.06" }, { label: "Set off by", value: "A sheet was saved" }, { label: "Number", value: "run-8841", copy: "run-8841" }],
    shares: [{ label: "A person", value: 52 }, { label: "Tools", value: 34 }, { label: "Thinking", value: 19 }],
    input: { sheet: "A-401", people: 180, edition: "2026", checks: ["width", "steps", "handrails"] }, output: { width: { drawn: 1.1, asked: 1.2, ok: false }, steps: { drawn: 17, ok: true }, handrails: null } },
  { id: "r2", title: "Nine options under 15 metres", agent: nadia, state: "done", when: "today, 13:58", took: "6 min 02 s", spans: [{ id: "a", title: "Read the brief", kind: "tool", start: 0, end: 9000, state: "done" }, { id: "b", title: "Draw 31 forms", kind: "agent", start: 9000, end: 214000, state: "done", facts: ["$0.31"] }, { id: "c", title: "Measure daylight", kind: "tool", start: 120000, end: 330000, state: "done" }, { id: "d", title: "Choose nine", kind: "model", start: 330000, end: 362000, state: "done" }], facts: [{ label: "Version", value: "Nadia 5" }, { label: "Cost", value: "$0.38" }], shares: [{ label: "Tools", value: 219 }, { label: "Thinking", value: 143 }], input: { limit: 15, brief: "harbour-library.pdf" }, output: { kept: 9, best: "Courtyard" } },
  { id: "r3", title: "Letter to the engineer", agent: omar, state: "done", when: "today, 11:20", took: "48 s", spans: [{ id: "a", title: "Read the remarks", kind: "tool", start: 0, end: 6000, state: "done" }, { id: "b", title: "Write the letter", kind: "model", start: 6000, end: 48000, state: "done" }], facts: [{ label: "Version", value: "Omar 2" }, { label: "Cost", value: "$0.04" }], input: { to: "Lena Brandt" }, output: { sent: true } },
  { id: "r4", title: "Sun in the reading hall", agent: suki, state: "done", when: "yesterday, 17:05", took: "2 min 10 s", spans: [{ id: "a", title: "Work out 24 hours", kind: "tool", start: 0, end: 130000, state: "done" }], facts: [{ label: "Cost", value: "$0.11" }], input: { day: "2026-12-21" }, output: { hours: 3.5 } },
]

/* an inbox */
export const talks = [
  { id: "t1", title: "Can we visit the site in January?", when: "14:18", group: "Open", agent: omar, unread: 1 }, { id: "t2", title: "The noise at the quay at night", when: "13:02", group: "Open", agent: omar, state: "waiting" as const }, { id: "t3", title: "Which stone is that at the entrance?", when: "11:40", group: "Open", agent: omar },
  { id: "t4", title: "Invoice 2291", when: "Yesterday", group: "Done" }, { id: "t5", title: "Opening hours of the café", when: "Yesterday", group: "Done" },
]
export const visitor = { name: "Ingrid Solberg", facts: [{ label: "From", value: "Halden Reading Club" }, { label: "Writes", value: "Norwegian and English" }, { label: "First letter", value: "3 October" }, { label: "Email", value: "ingrid@reading.example", copy: "ingrid@reading.example" }], earlier: [{ id: "e1", title: "Where can the club meet while you build?", when: "12 November, answered by Mara" }, { id: "e2", title: "A list of 40 members", when: "3 October, answered by Omar" }] }
export const letters: InboxMessage[] = [
  { id: "m1", from: "customer", name: "Ingrid Solberg", text: "Good morning! Our reading club would love to see the site before the roof goes on. Would a Saturday in January be possible? We are twelve, and one of us uses a wheelchair.", when: "Yesterday, 16:40" },
  { id: "m2", from: "agent", name: "Omar", agent: omar, text: "What a good idea. I am asking the site office which Saturdays are free, and whether the lift is running by then.", when: "Yesterday, 16:42" },
  { id: "m3", from: "customer", name: "Ingrid Solberg", text: "Thank you! The 16th would suit us best.", when: "Today, 14:18" },
]
export const reply = "The 16th works. Please come to the east gate at eleven, where Tom will meet you.\n\nThe lift is running, so all twelve of you can go up to the reading hall. Helmets are at the gate; please wear firm shoes."

/* decisions */
export const decisions: DeskDecision[] = [
  { id: "d1", agent: omar, waiting: "4 min", title: "Send the new width to 3 consultants?", reason: "The stair gets ten centimetres wider. They need to know before Thursday, because the beam on axis C moves with it.", approveLabel: "Send 3 letters", facts: [{ label: "To", value: "Structure, daylight, fire safety" }, { label: "Attached", value: "2 sheets" }], evidence: <QuotedMessage agent={omar} text="The east stair is now 1.20 m wide between the handrails. The west wall moves by 10 cm. Could you check the beam on axis C by Thursday?" />, rule: "Always allow letters to these three.", habit: "You said yes the last 14 times." },
  { id: "d2", agent: pixel, waiting: "9 min", title: "Change the limit in the height check?", reason: "The city lowered the limit from 18 to 15 metres, plant included. Two tests follow the old number.", approveLabel: "Make the change", evidence: <Diff file="rules/height.ts" patch={"@@ rules/height.ts @@\n export function fits(roof: number, plant: number) {\n-  return roof <= 18\n+  return roof + plant <= cityRule(\"quay.height\")\n }"} />, rule: "Always allow changes to rules that have tests." },
  { id: "d3", agent: bruno, waiting: "21 min", title: "Pay the planning fee of $1,840?", reason: "The application can't be handed in without it. It is due tomorrow at noon.", approveLabel: "Pay $1,840", permanent: true, facts: [{ label: "To", value: "City of Halden, planning office" }, { label: "Account", value: "Projects" }, { label: "For", value: "Application HB-2291" }] },
  { id: "d4", agent: vera, waiting: "32 min", title: "Mark stair 2 as wide enough?", reason: "With the wall moved it measures 1.20 m. That is exactly the least the code allows, and builders are rarely exact.", approveLabel: "Mark it", evidence: <div className="border border-border bg-card p-4"><PlanDrawing /></div> },
]

/* research */
export const found: ResearchSource[] = [
  { id: "1", title: "Timber above water: 40 quays in the north", by: "Harbour archive, 2025", url: "https://example.com/quays", state: "used", note: "How long piles last, by kind of wood" },
  { id: "2", title: "Building code 2026, section 9", by: "Planning office", url: "https://example.org/code", state: "used", note: "Loads near water" },
  { id: "3", title: "Survey of the quay of 1911", by: "Halden survey, October", state: "used", note: "Two of 48 piles are soft" },
  { id: "4", title: "Why oak is best for everything", by: "A sawmill's website", url: "https://example.net/oak", state: "left", note: "Left out: it sells oak" },
  { id: "5", title: "Repairs under water without a dry dock", by: "Port magazine, 2024", state: "used", note: "What it costs for each pile" },
]
export const reportText = `The survey found **two soft piles out of 48**, both at the east end. The others have lost less than a centimetre since 1911.

| Way | Cost | Weeks | Lasts |
| --- | ---: | ---: | --- |
| Replace two piles | €38,000 | 3 | 60 years |
| Sleeves round all 48 | €210,000 | 11 | 40 years |
| New concrete quay | €1,900,000 | 40 | 80 years |

## What the load comes to

The new building puts $q = 5.2\\ \\mathrm{kN/m^2}$ on the quay. A sound pile carries

$$N = q \\cdot A = 5.2 \\cdot 12.5 = 65\\ \\mathrm{kN}$$

which is a third of what the code allows.

## What I would do first

\`\`\`mermaid
flowchart LR
  a[Replace two piles] --> b{Sound after a year?}
  b -->|Yes| c([Look again in 2036])
  b -->|No| d[Sleeves at the east end]
\`\`\`
`
export const nextQuestions = ["What if the water rises by 40 cm?", "Who can do this in March?", "Draw the two piles on the plan"]

/* a table */
const rooms = [["Reading hall", 0, 1200, 1184], ["Children's library", 0, 420, 431], ["Quiet rooms", 1, 360, 352], ["Event hall", 0, 350, 368], ["Workshops", 1, 240, 240], ["Café", 0, 180, 176], ["Staff rooms", 2, 150, 158], ["Foyer", 0, 130, 142], ["Store", -1, 90, 88]] as const
const m2 = (n: number) => `${n.toLocaleString("en")} m²`
export const roomSheet = { name: "Harbour Library.xlsx", sheets: [{ name: "Areas", rows: [["Room", "Floor", "Brief", "Drawn", "Difference"], ...rooms.map(([n, f, b, d]) => [n, f, b, d, d - b])], formats: { 2: m2, 3: m2, 4: (n: number) => (n > 0 ? `+${n}` : String(n)) } }], maxHeight: 420 }
export const roomColumns = { label: "9 rooms", rows: rooms.map(([Room, Floor, Brief, Drawn]) => ({ Room, Floor, Brief, Drawn })) }
export const dataAnswers: DataAnswer[] = [
  { id: "a1", question: "Which rooms got larger than the brief?", answer: <p>Four of nine. The event hall grew most, by 18 m², because of the wider stage.</p>, picture: <BarList label="Larger than the brief" items={[{ label: "Event hall", value: 18 }, { label: "Foyer", value: 12 }, { label: "Children's library", value: 11 }, { label: "Staff rooms", value: 8 }]} format={(n) => `+${n} m²`} /> },
  { id: "a2", question: "How is the area shared out?", answer: <p>Rooms for reading take up almost two thirds of it.</p>, picture: <DonutChart label="How the area is shared out" size={176} format={m2} parts={[{ label: "Reading", value: 1967 }, { label: "Public", value: 686 }, { label: "Work", value: 398 }, { label: "Store", value: 88 }]} /> },
]

/* knowledge */
export const library: LibrarySource[] = [
  { id: "code", title: "Building code 2026", topic: "Rules", weight: 1, from: "Website of the city", read: "This morning", state: "fresh", on: true, used: 212 },
  { id: "old", title: "Building code 2024", topic: "Rules", weight: 0.8, from: "Shared folder", read: "3 March", state: "fresh", on: false, used: 0 },
  { id: "brief", title: "Harbour Library, brief", topic: "The project", weight: 0.4, from: "Shared folder", read: "Yesterday", state: "fresh", on: true, used: 148 },
  { id: "quay", title: "Survey of the quay", topic: "The site", weight: 0.6, from: "Letter from the surveyor", read: "12 October", state: "old", on: true, used: 64 },
  { id: "soil", title: "Soil report", topic: "The site", weight: 0.5, from: "Shared folder", read: "Being read now", state: "reading", on: true, used: 12 },
  { id: "fire", title: "Fire safety, guide for libraries", topic: "Rules", weight: 0.7, from: "Upload", read: "9 November", state: "fresh", on: true, used: 97 },
  { id: "hill", title: "Hill School, drawings", topic: "Past projects", weight: 0.9, from: "Archive", read: "2 September", state: "fresh", on: true, used: 31 },
  { id: "mill", title: "Mill houses, details", topic: "Past projects", weight: 0.5, from: "Archive", read: "", state: "broken", on: true, used: 0 },
  { id: "price", title: "Prices of materials", topic: "Money", weight: 0.4, from: "Price service", read: "An hour ago", state: "fresh", on: true, used: 73 },
]
const words: [string, string, string][] = [["stair", "code", "Stairs that serve more than 150 people are at least 1.20 m wide, measured between the handrails."], ["stair", "fire", "Two ways out are needed from every reading room for more than 50 people."], ["stair", "hill", "Stair A was built 1.35 m wide after the review."], ["quay", "quay", "Two of 48 piles are soft, both at the east end."], ["height", "code", "Rooftop plant and lift rooms count towards the height."], ["cost", "price", "Glulam beams, delivered: €1,140 for each cubic metre."]]
export const findIn = (q: string) => words.filter(([w]) => q.toLowerCase().includes(w)).map(([, id, text]) => ({ id, words: text }))

/* an incident */
export const events = [
  { id: "1", title: "Omar took the list from October", when: "14:02", detail: "The new list has another name, and he searched for the old one.", state: "done" as const },
  { id: "2", title: "The first letter went out", when: "14:04", state: "done" as const },
  { id: "3", title: "Mara saw it and stopped him", when: "14:06", detail: "14 of 60 had been sent.", state: "done" as const },
  { id: "4", title: "Letters are being called back", when: "14:11", detail: "9 of 14 so far.", state: "working" as const },
]
export const apology = "Hello,\n\na letter about the library reached you by mistake this afternoon. Please ignore it, there is nothing you have to do.\n\nWe have changed how we choose addresses so that it can't happen again. I am sorry for the trouble.\n\nMara Lind"
