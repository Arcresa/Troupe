/**
 * One story runs through every page of this Storybook.
 *
 * Halden is a small architecture studio designing a library on a quay. The city has just
 * lowered the height limit from 18 to 15 metres, and a handful of agents help rework
 * the scheme, check it and tell the consultants. All names and numbers are made up.
 */
import type { Agent, AgentState } from "@/lib/troupe/agent"
import type { MessagePart, ToolCopy } from "@/components/troupe/message-parts"
import type { ToolPermission } from "@/components/troupe/tool-permissions"
import type { PlanStep } from "@/components/troupe/plan"
import type { FleetAgent } from "@/components/troupe/mission-control"
import type { ActivityEntry } from "@/components/troupe/activity-log"
import type { InboxItem } from "@/components/troupe/approval-inbox"
import type { Source } from "@/components/troupe/source-link"

export const nadia: Agent = { id: "nadia", name: "Nadia", role: "Studies massing and options", avatar: "blocks.signal.0.7.1.0.0" }
export const bruno: Agent = { id: "bruno", name: "Bruno", role: "Keeps areas and costs", avatar: "terraces.ochre.1.2.3.0.0" }
export const pixel: Agent = { id: "pixel", name: "Ida", role: "Updates the drawings", avatar: "fins.verdigris.0.5.3.0.0" }
export const omar: Agent = { id: "omar", name: "Omar", role: "Writes to consultants", avatar: "vaults.cobalt.1.2.1.0.0" }
export const vera: Agent = { id: "vera", name: "Vera", role: "Checks the building code", avatar: "stairs.iris.1.0.2.0.2" }
export const suki: Agent = { id: "suki", name: "Suki", role: "Runs sun and daylight studies", avatar: "shell.glass.0.6.2.0.1" }
export const cast = [nadia, bruno, pixel, omar, vera, suki]

export const sources: Source[] = [
  { title: "City notice: building heights on the quay", url: "https://example.com/quay-height", quote: "From 1 March, buildings on the quay may rise 15 metres above street level." },
  { title: "Planning rules, section 4.2", url: "https://example.org/rules/4-2", quote: "Rooftop plant and lift overruns count towards the height." },
  { title: "Harbour Library, client brief", url: "https://example.net/library/brief" },
]

export const plan: PlanStep[] = [
  { id: "1", title: "Read the new height rule", note: "15 m, plant included", status: "done" },
  { id: "2", title: "Test options for area, height and daylight", note: "6 of 9 tested", status: "active" },
  { id: "3", title: "Check stairs and ways out", status: "todo" },
  { id: "4", title: "Send the best scheme to the consultants", status: "todo" },
]

export const permissions: ToolPermission[] = [
  { id: "web", name: "Search the web", description: "Reads public pages. Changes nothing.", permission: "allow" },
  { id: "mail", name: "Send email", description: "Writes to people from studio@halden.example.", permission: "ask" },
  { id: "model", name: "Change the model", description: "Edits the shared model and its sheets.", permission: "off" },
  { id: "pay", name: "Make payments", description: "Moves real money, so it always asks.", permission: "ask", permanent: true },
]

export const fleet: FleetAgent[] = [
  { agent: nadia, state: "waiting", task: "Rework the library under 15 metres", activity: "Wants to send 3 emails", elapsed: "Waiting 4 min", cost: "$0.38" },
  { agent: suki, state: "error", task: "Daylight study for the reading hall", activity: "Can't open the weather file", elapsed: "Stopped 11 min ago", cost: "$0.09" },
  { agent: pixel, state: "working", task: "Lower the roof line on every section", activity: "Editing 4 sheets", progress: 62, elapsed: "6 min", cost: "$0.52" },
  { agent: omar, state: "speaking", task: "Tell the consultants about the change", activity: "Writing letter 2 of 3", progress: 38, elapsed: "3 min", cost: "$0.14" },
  { agent: vera, state: "thinking", task: "Check stair widths on the ground floor", elapsed: "40 sec", cost: "$0.03" },
  { agent: bruno, state: "done", task: "Work out how much floor area we lose", activity: "Schedule ready", elapsed: "Took 9 min", cost: "$0.21" },
]

export const inbox: InboxItem[] = [
  { id: "a", agent: nadia, waiting: "4 minutes", title: "Send the new scheme to 3 consultants?", reason: "The courtyard option meets the brief and the new limit. They need it before Thursday's meeting.", facts: [{ label: "To", value: "Structure, daylight and fire safety" }, { label: "From", value: "studio@halden.example" }, { label: "Attached", value: "4 sections, 1 model" }], approveLabel: "Send 3 emails", allowAlways: "Always allow emails to these three" },
  { id: "b", agent: bruno, waiting: "1 minute", title: "Pay the planning fee to the city?", reason: "The application can't be handed in without it. It is due tomorrow.", facts: [{ label: "Amount", value: "$1,840.00" }, { label: "To", value: "City planning office, application 2207" }], risk: "permanent", approveLabel: "Pay $1,840.00" },
]

export const activity: ActivityEntry[] = [
  { id: "1", time: "14:32", agent: pixel, action: "lowered the roof line on A-301", by: "rule", result: "ok", undo: () => {} },
  { id: "2", time: "14:28", agent: omar, action: "emailed the structural engineer", by: "you", result: "ok" },
  { id: "3", time: "14:21", agent: suki, action: "tried to open the weather file", by: "you", result: "failed" },
  { id: "4", time: "14:17", agent: bruno, action: "tried to open the fee file", by: "nobody", result: "blocked" },
  { id: "5", time: "14:05", agent: nadia, action: "tested 9 massing options", by: "nobody", result: "ok" },
]

export const answer = `Yes, it can. **Courtyard** is the best of nine options: it keeps the whole brief and stays under the new limit.

| Option | Floor area | Height | Rooms with daylight |
| --- | ---: | ---: | ---: |
| Courtyard | 6,240 m² | 14.6 m | 78% |
| Terraces | 6,050 m² | 13.8 m | 84% |
| Towers | 6,410 m² | 15.0 m | 61% |

Terraces are brighter, but 150 m² short of the brief. Towers leave too many rooms in the dark.`

export const reasoning = `The limit is now 15 m, and rooftop plant counts towards it.
The brief asks for 6,200 m² and daylight in 70% of the rooms.
Losing the top floor would cost about 940 m², so the plan has to spread out.
A garden in the middle lets a deeper building still get light from both sides.`

export const patch = `@@ rules/height.ts @@
 export function checkHeight(roof: number, plant: number) {
-  const limit = 18
+  const limit = useCityRule("quay.height")
   return {
-    ok: roof <= limit,
+    ok: roof + plant <= limit,
+    over: Math.max(0, roof + plant - limit),
   }
 }
`

export const toolCopy: Record<string, ToolCopy> = {
  testMassing: {
    title: (p) => (p.state === "output-available" ? "Tested 9 massing options" : "Testing massing options"),
    detail: (p) => (p.state === "output-available" ? "2.1 sec" : undefined),
  },
  sendScheme: {
    title: (p) => (p.state === "output-available" ? "Sent the scheme to 3 consultants" : p.state === "output-denied" ? "Scheme not sent" : "Sending the scheme"),
    approval: () => ({ title: inbox[0].title, reason: inbox[0].reason, facts: inbox[0].facts, approveLabel: inbox[0].approveLabel, allowAlways: inbox[0].allowAlways }),
  },
}

export const states: AgentState[] = ["idle", "listening", "thinking", "working", "speaking", "waiting", "done", "error", "offline"]
export const askSend: MessagePart = { type: "tool-sendScheme", toolCallId: "t2", state: "approval-requested", input: { to: ["Structure", "Daylight", "Fire safety"] }, approval: { id: "ap1" } }
