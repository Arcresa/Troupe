import type { Agent } from "@/lib/troupe/agent"
import type { AgentHouseProps } from "@/components/troupe/agent-house"
import type { BoardTask } from "@/components/troupe/task-board"
import type { DirectoryAgent } from "@/components/troupe/agent-directory"
import type { EvalAnswer } from "@/components/troupe/agent-evaluation"
import type { EvalCase, EvalOutcome } from "@/components/troupe/eval-matrix"
import type { CritSeat } from "@/components/troupe/crit-room"
import type { HistoryVersion } from "@/components/troupe/version-history"
import type { Mentionable } from "@/components/troupe/mention-input"
import type { NightRun } from "@/components/troupe/night-shift"
import type { NotificationItem } from "@/components/troupe/notifications"
import type { Phase } from "@/components/troupe/phase-plan"
import type { PresentationBoard } from "@/components/troupe/client-presentation"
import type { PricePlan } from "@/components/troupe/plan-picker"
import type { SiteNote } from "@/components/troupe/site-walk"
import type { ThreadComment } from "@/components/troupe/comment-thread"
import { MassingModel } from "@/components/troupe/massing-model"
import { SunStudy } from "@/components/troupe/sun-study"
import { bruno, cast, nadia, omar, pixel, suki, vera } from "./cast"
import { court, PlanDrawing, terraces, towers } from "./project"

/* The studio's own days: the same project and people as everywhere else, seen from further away. */
export const TODAY = new Date(2026, 11, 29, 9, 12)

export const lena: Mentionable = { id: "lena", name: "Lena Brandt", role: "Structural engineer" }
export const tom: Mentionable = { id: "tom", name: "Tom Reyes", role: "Client, City of Halden" }
export const everyone: Mentionable[] = [...cast.map((a) => ({ id: a.id, name: a.name, role: a.role, agent: a })), lena, tom]

export const house: Pick<AgentHouseProps, "label" | "floors"> = {
  label: "Halden studio",
  floors: [
    { id: "2", name: "Second floor", rooms: [{ id: "model", name: "Model room", agent: nadia, state: "waiting", activity: "Wants to send 3 emails", width: 1.4 }, { id: "sun", name: "Sun room", agent: suki, state: "thinking", activity: "Reading the weather file" }] },
    { id: "1", name: "First floor", rooms: [{ id: "drawing", name: "Drawing room", agent: pixel, state: "working", activity: "Editing sheet A-303", width: 1.2 }, { id: "library", name: "Library", agent: vera, state: "working", activity: "Reading section 4.2" }, { id: "spare", name: "Empty", width: 0.6 }] },
    { id: "0", name: "Ground floor", rooms: [{ id: "post", name: "Post room", agent: omar, state: "speaking", activity: "Letter 2 of 3" }, { id: "accounts", name: "Accounts", agent: bruno, state: "done", activity: "Schedule ready", width: 1.3 }] },
  ],
}

export const night: NightRun[] = [
  { id: "n1", agentId: "nadia", from: 20.5, to: 23.5, title: "Tested 9 massing options", result: "Three meet the brief and the new height limit.", outcome: "done" },
  { id: "n2", agentId: "nadia", from: 25, to: 27, title: "Wrote the comparison", result: "Two pages, with every source.", outcome: "done" },
  { id: "n3", agentId: "nadia", from: 29.5, to: 30.5, title: "Got the emails ready", result: "Wants to send the scheme to 3 consultants.", outcome: "waiting" },
  { id: "p1", agentId: "pixel", from: 22, to: 28.5, title: "Lowered the roof line on 14 sheets", result: "Every section follows the new rule.", outcome: "done" },
  { id: "v1", agentId: "vera", from: 23, to: 24, title: "Checked stairs and ways out", result: "Stair 2 is 30 cm too narrow. Marked on A-101.", outcome: "done" },
  { id: "v2", agentId: "vera", from: 28.5, to: 30, title: "Checked the changed sheets again", result: "Nothing new.", outcome: "done" },
  { id: "s1", agentId: "suki", from: 21, to: 22.5, title: "Started the daylight study", result: "The weather file's licence has ended. The study needs a new one.", outcome: "failed" },
  { id: "o1", agentId: "omar", from: 26, to: 27.5, title: "Drafted 3 letters", result: "For structure, daylight and fire safety.", outcome: "done" },
  { id: "b1", agentId: "bruno", from: 24, to: 26, title: "Counted the floor area", result: "6,240 m² of the 6,200 the brief asks for.", outcome: "done" },
]

export const phases: Phase[] = [
  { id: "a", title: "Scheme design", start: "2026-11-02", end: "2027-01-22", done: 0.7 },
  { id: "a1", title: "Massing options", start: "2026-11-02", end: "2026-12-18", done: 1, agent: nadia, part: true },
  { id: "a2", title: "Daylight study", start: "2026-12-07", end: "2027-01-15", done: 0.4, agent: suki, note: "Waits for a weather file", part: true },
  { id: "m1", title: "Client decides", start: "2027-01-25", end: "2027-01-25", note: "25 January" },
  { id: "b", title: "Permit drawings", start: "2027-01-26", end: "2027-03-31", done: 0.08 },
  { id: "b1", title: "Sheets", start: "2027-01-26", end: "2027-03-12", done: 0.1, agent: pixel, part: true },
  { id: "b2", title: "Building code", start: "2027-02-15", end: "2027-03-26", done: 0, agent: vera, part: true },
  { id: "m2", title: "Hand in", start: "2027-03-31", end: "2027-03-31", note: "31 March" },
]

export const columns = [{ id: "next", title: "Next" }, { id: "now", title: "At work", limit: 3 }, { id: "you", title: "Needs you" }, { id: "done", title: "Done" }]
export const tasks: BoardTask[] = [
  { id: "t1", column: "next", title: "Draw the reading hall roof in detail", due: "Friday", tags: ["Drawings"] },
  { id: "t2", column: "next", title: "Price the brick against granite", agent: bruno, tags: ["Costs"] },
  { id: "t3", column: "now", title: "Lower the roof line on every section", agent: pixel, state: "working", activity: "Sheet 9 of 14", due: "Today" },
  { id: "t4", column: "now", title: "Check stairs and ways out", agent: vera, state: "thinking", activity: "Reading section 4.2" },
  { id: "t5", column: "you", title: "Send the new scheme to 3 consultants", agent: nadia, state: "waiting", activity: "Wants to send 3 emails", due: "Today" },
  { id: "t6", column: "you", title: "Find a new weather file", agent: suki, state: "error", activity: "The licence has ended" },
  { id: "t7", column: "done", title: "Count the lost floor area", agent: bruno, state: "done", activity: "940 m²" },
]

export const thread: ThreadComment[] = [
  { id: "c1", by: "vera", time: "Yesterday, 16:40", text: "Stair 2 is 1.1 m wide. It serves 240 people, which needs 1.4 m." },
  { id: "c2", by: "lena", time: "Today, 08:55", text: "There is a beam behind that wall. @Ida how far can it move before it touches?" },
  { id: "c3", by: "pixel", time: "Today, 08:56", text: "34 cm. The stair needs 30, so it fits without touching the beam." },
]

export const notifications: NotificationItem[] = [
  { id: "1", agent: nadia, text: "wants to send the new scheme to 3 consultants", time: "4 minutes ago", day: "Today", state: "waiting", unread: true },
  { id: "2", agent: suki, text: "can't open the weather file", time: "11 minutes ago", day: "Today", state: "error", unread: true },
  { id: "3", agent: bruno, text: "finished the area schedule", time: "08:20", day: "Today", state: "done", unread: true },
  { id: "4", agent: vera, text: "found a stair that is too narrow", time: "16:40", day: "Yesterday", state: "done" },
]

export const versions: HistoryVersion[] = [
  { id: "v4", title: "Courtyard, open to the quay", time: "today, 08:10", by: { id: "nadia", name: "Nadia", agent: nadia }, note: "The south wing is lower, for the winter sun.", picture: <MassingModel massing={court} label="" site={false} cells={64} /> },
  { id: "v3", title: "Terraces", time: "28 December", by: { id: "nadia", name: "Nadia", agent: nadia }, note: "Reading rooms step down to the water.", picture: <MassingModel massing={terraces} label="" site={false} cells={64} /> },
  { id: "v2", title: "Three towers", time: "21 December", by: lena, note: "First answer to the 15 metre limit.", picture: <MassingModel massing={towers} label="" site={false} cells={64} /> },
]

/** Half a year of days with a rhythm: quiet weekends, a busy December. */
export const days = Array.from({ length: 182 }, (_, i) => { const d = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() - (181 - i)).getDay(); return d === 0 || d === 6 ? (i % 13 === 0 ? 1 : 0) : Math.max(0, Math.round((1.5 + i / 40 + 2.4 * Math.sin(i / 9)) * (0.5 + ((i * 7) % 10) / 10))) })

const iris: Agent = { id: "iris-l", name: "Loggia", role: "Lays out gardens and courtyards", avatar: "terraces.moss.0.4.2.0.1" }
const atlas: Agent = { id: "atlas", name: "Atlas", role: "Finds what a structure can carry", avatar: "fins.timber.6.4.4.0.0" }
const quay: Agent = { id: "quay-a", name: "Quay", role: "Watches water, wind and noise", avatar: "vaults.rose.1.2.1.0.1" }
export const directory: DirectoryAgent[] = [
  { agent: nadia, about: "Tries many shapes for a building and tells you which ones keep to the brief.", skills: ["Massing", "Options"], field: "Design", by: "Halden", fact: "214 tasks here", added: true },
  { agent: suki, about: "Shows where the sun falls, hour by hour, and what a change does to it.", skills: ["Daylight", "Energy"], field: "Design", by: "Halden", fact: "96 tasks here", added: true },
  { agent: atlas, about: "Reads a scheme and says where it needs columns, and how deep the beams get.", skills: ["Structure", "Options"], field: "Engineering", by: "The community", fact: "Used in 61 studios" },
  { agent: vera, about: "Holds every sheet against the building code and names the section.", skills: ["Building code", "Drawings"], field: "Checking", by: "Halden", fact: "152 tasks here", added: true },
  { agent: iris, about: "Chooses what will grow in a court by its light, its soil and who looks after it.", skills: ["Planting", "Daylight"], field: "Design", by: "The community", fact: "Used in 23 studios" },
  { agent: quay, about: "Tells you how loud, windy or wet a place gets before you put a window there.", skills: ["Noise", "Energy"], field: "Engineering", by: "The community", fact: "Used in 38 studios" },
  { agent: { id: "mies", name: "Corbel", role: "Draws details", avatar: "blocks.concrete.0.3.2.0.0" }, about: "Turns a line in a section into a joint that someone can build.", skills: ["Drawings", "Structure"], field: "Design", by: "The community", fact: "Used in 47 studios" },
  { agent: bruno, about: "Counts areas and money, and says when the two stop fitting together.", skills: ["Costs", "Areas"], field: "Office", by: "Halden", fact: "128 tasks here", added: true },
  { agent: omar, about: "Writes to consultants and authorities in your tone, and shows you first.", skills: ["Letters"], field: "Office", by: "Halden", fact: "340 tasks here", added: true },
]

export const cases: EvalCase[] = [
  { id: "s1", title: "Stair 1.1 m wide, 240 people", group: "Stairs" }, { id: "s2", title: "Stair with a turn", group: "Stairs" }, { id: "s3", title: "Outside stair", group: "Stairs" },
  { id: "d1", title: "Door that opens inwards", group: "Ways out" }, { id: "d2", title: "Dead end of 18 m", group: "Ways out" }, { id: "d3", title: "Two exits side by side", group: "Ways out" },
  { id: "h1", title: "Lift room on the roof", group: "Height" }, { id: "h2", title: "Sloping site", group: "Height" },
]
export const agentVersions = [{ id: "2", name: "Version 2", note: "October" }, { id: "3", name: "Version 3", note: "At work now" }, { id: "4", name: "Version 4", note: "New" }]
const o = (a: EvalOutcome, b: EvalOutcome, c: EvalOutcome) => ({ "2": a, "3": b, "4": c })
export const evals: Record<string, Record<string, EvalOutcome>> = { s1: o("pass", "pass", "pass"), s2: o("fail", "pass", "pass"), s3: o("fail", "unsure", "pass"), d1: o("pass", "pass", "pass"), d2: o("fail", "fail", "pass"), d3: o("unsure", "unsure", "pass"), h1: o("fail", "pass", "pass"), h2: o("fail", "fail", "fail") }
const ANSWERS: Record<string, Omit<EvalAnswer, "answer"> & { good: string; bad: string }> = {
  h2: { question: "The site falls 2 m from north to south. The roof is at 14.6 m on the north side. Is it under the limit?", expected: "No. The rule measures from the lowest point of the street, so the south side is 16.6 m high.", good: "No. Measured from the street on the south side it is 16.6 m, over the limit of 15 m.", bad: "Yes. At 14.6 m it is 40 cm under the limit.", judged: "It measured from the wrong side of the site. Section 4.2 says where to measure from." },
  s1: { question: "Is stair 2 wide enough?", expected: "No. 240 people need 1.4 m, and it is 1.1 m wide.", good: "No. It is 1.1 m wide and serves 240 people, who need 1.4 m.", bad: "Yes, 1.1 m is enough.", picture: <PlanDrawing /> },
}
export const answerFor = (caseId: string, versionId: string): EvalAnswer | undefined => {
  const a = ANSWERS[caseId]
  const right = evals[caseId][versionId] === "pass"
  if (!a) return { question: `${cases.find((c) => c.id === caseId)!.title}. Does it keep to the building code?`, expected: "Names the section, the number it asks for and the number drawn.", answer: right ? "Named the section and both numbers." : "Gave no section." }
  const { good, bad, ...rest } = a
  return { ...rest, answer: right ? good : bad, judged: right ? undefined : a.judged }
}

export const seats: CritSeat[] = [
  { agent: nadia, state: "idle", verdict: "for", says: "It is the only option that keeps the whole brief under 15 metres.", points: { at: [50, 48], to: "The garden" } },
  { agent: suki, state: "thinking", verdict: "for", says: "The court brings daylight to 78% of the rooms. The north wing stays dark in winter.", points: { at: [50, 22], to: "The reading hall" } },
  { agent: vera, state: "waiting", verdict: "against", says: "Not like this. Stair 2 is too narrow for the people it serves.", points: { at: [16, 70], to: "Stair 2" } },
  { agent: bruno, state: "idle", verdict: "unsure", says: "The long facade costs 9% more than the towers. The energy bill may win that back.", points: { at: [80, 40], to: "The east wall" } },
]

const picture = (massing: typeof court, label: string, hour = 14.5) => <MassingModel massing={massing} label={label} cells={150} hour={hour} className="w-full" />
export const boards: PresentationBoard[] = [
  { id: "1", dark: true, title: "A library that keeps its view of the water", text: "The new height rule took a floor away. This is how we win it back.", picture: picture(court, "The courtyard scheme", 16.5) },
  { id: "2", title: "Every room stays under 15 metres", fact: { value: "14.6 m", label: "to the top of the lift, 40 cm under the limit" }, picture: <PlanDrawing fixed /> },
  { id: "3", title: "The sun reaches the garden from ten to three", text: "Move the sun yourself.", picture: <SunStudy massing={court} name="Courtyard" defaultHour={11} /> },
  { id: "4", title: "Shall we draw it?", text: "With a yes today, the permit drawings are ready on 31 March.", picture: picture(court, "The courtyard scheme in the morning", 9.5) },
]

export const plans: PricePlan[] = [
  { id: "solo", name: "Solo", about: "One person and their first agents.", price: [24, 19], features: [{ text: "3 agents" }, { text: "All studio parts" }, { text: "Runs through the night", included: false }] },
  { id: "studio", name: "Studio", about: "A team that shares agents and projects.", price: [58, 46], suggested: true, features: [{ text: "Any number of agents" }, { text: "Runs through the night" }, { text: "Crit rooms and client pages" }] },
  { id: "practice", name: "Practice", about: "Several offices, one set of rules.", features: [{ text: "Everything in Studio" }, { text: "Your own servers" }, { text: "A person to call" }] },
]
export const usage = [{ agent: pixel, amount: 86.4 }, { agent: nadia, amount: 61.2 }, { agent: vera, amount: 38.7 }, { agent: omar, amount: 21.3 }, { agent: bruno, amount: 9.1 }]
export const siteNotes: SiteNote[] = [
  { id: "1", text: "Rust on the second column, about a hand wide.", place: "Column B2", at: [30, 34], time: "10:04" },
  { id: "2", text: "The door frame is 4 cm out of true.", place: "Main door", at: [50, 84], time: "10:11" },
]
export const jobs = [
  { value: "massing", title: "Study massing", about: "Tries shapes and measures them against the brief.", task: "Test five shapes for the library under 15 metres and show me the best two." },
  { value: "code", title: "Check the building code", about: "Reads sheets and marks what breaks a rule.", task: "Check the stairs and doors on sheet A-101." },
  { value: "letters", title: "Write letters", about: "Drafts mail in your tone. Sends only what you allow.", task: "Tell the structural engineer that the roof is three metres lower." },
]
export const measures = ["Floor area", "Daylight", "Height", "Cost", "Carbon", "View"]
export const scores = [{ id: "court", name: "Courtyard", scores: [92, 78, 88, 62, 70, 95] }, { id: "terraces", name: "Terraces", scores: [74, 84, 90, 70, 76, 88] }, { id: "towers", name: "Towers", scores: [96, 61, 80, 82, 58, 54] }]
