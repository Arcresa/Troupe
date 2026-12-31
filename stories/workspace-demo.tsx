import * as React from "react"
import { AgentBuilder } from "@/components/troupe/agent-builder"
import { AgentChat, type ChatMessage } from "@/components/troupe/agent-chat"
import { ActivityLog } from "@/components/troupe/activity-log"
import { AgentWorkspace } from "@/components/troupe/agent-workspace"
import { AutonomySelect } from "@/components/troupe/autonomy-select"
import { ContextMeter } from "@/components/troupe/context-meter"
import type { Autonomy } from "@/components/troupe/autonomy-picker"
import { DesignOptions } from "@/components/troupe/design-options"
import { SunStudy } from "@/components/troupe/sun-study"
import { Dialog, DialogContent } from "@/components/troupe/dialog"
import { Plan } from "@/components/troupe/plan"
import { Sources } from "@/components/troupe/sources"
import { Team } from "@/components/troupe/team"
import { ToolCall } from "@/components/troupe/tool-call"
import { announce } from "@/hooks/troupe/use-announce"
import { activity, bruno, cast, nadia, omar, permissions, pixel, sources, suki, toolCopy, vera } from "./cast"
import { options } from "./project"
import { useDemoRun } from "./demo"

const OTHERS: Record<string, ChatMessage[]> = {
  bruno: [{ id: "1", role: "user", parts: [{ type: "text", text: "How much floor area does the new limit cost us?" }] }, { id: "2", role: "assistant", parts: [{ type: "tool-readAreas", toolCallId: "l", state: "output-available", input: { sheet: "Areas" }, output: { lost_m2: 940 } }, { type: "text", text: "About **940 m² of lost floor area** if the old scheme simply loses its top floor. The courtyard option wins all of it back." }] }],
  pixel: [{ id: "1", role: "user", parts: [{ type: "text", text: "Lower the roof line on every section." }] }, { id: "2", role: "assistant", parts: [{ type: "text", text: "Done on all four sections. The roof line now follows the height rule, so this happens by itself next time." }] }],
}

function OptionsPanel() {
  const [v, setV] = React.useState("court")
  return <div className="grid gap-6"><DesignOptions label="Massing options" options={options} value={v} onValueChange={setV} /><SunStudy massing={options.find((o) => o.value === v)!.massing} name={options.find((o) => o.value === v)!.name} /></div>
}

/** The whole kit in one product, with a scripted run behind it. */
export function WorkspaceDemo({ landmark, onSaveFile }: { landmark?: boolean; onSaveFile?: (name: string, data: Blob) => void }) {
  const demo = useDemoRun()
  const [agentId, setAgentId] = React.useState("nadia")
  const [autonomy, setAutonomy] = React.useState<Autonomy>("ask-changes")
  const [building, setBuilding] = React.useState(false)
  const agent = cast.find((a) => a.id === agentId)!
  const isNadia = agentId === "nadia"
  const agents = [
    { agent: nadia, state: demo.state },
    { agent: pixel, state: "working" as const, activity: "Editing 4 sheets" },
    { agent: omar, state: "speaking" as const, activity: "Letter 2 of 3" },
    { agent: vera, state: "thinking" as const },
    { agent: bruno, state: "done" as const },
    { agent: suki, state: "offline" as const },
  ]
  return (
    <>
      <AgentWorkspace
        landmark={landmark}
        brand={<span className="flex items-center gap-2 font-heading text-lg font-semibold">Halden</span>}
        agents={agents}
        agentId={agentId}
        onAgentChange={setAgentId}
        threads={[{ id: "t1", title: "Library under 15 metres", agentId: "nadia" }, { id: "t2", title: "Lost floor area", agentId: "bruno" }, { id: "t3", title: "Roof line", agentId: "pixel" }]}
        threadId={{ nadia: "t1", bruno: "t2", pixel: "t3" }[agentId]}
        onThreadChange={(id) => setAgentId({ t1: "nadia", t2: "bruno", t3: "pixel" }[id]!)}
        onNewThread={() => (setAgentId("nadia"), demo.reset())}
        onNewAgent={() => setBuilding(true)}
        toolbar={<ContextMeter used={64000} limit={200000} parts={[{ label: "Conversation", tokens: 31000 }, { label: "Site documents", tokens: 24000 }, { label: "Instructions", tokens: 9000 }]} />}
        panels={[
          { value: "options", label: "Options", content: <OptionsPanel /> },
          { value: "plan", label: "Plan", content: <div className="grid gap-4"><Plan title="Redesign under 15 metres" steps={demo.steps} /><Sources sources={sources} defaultOpen /></div> },
          { value: "team", label: "Team", count: 3, content: <Team members={[{ agent: pixel, state: "working", task: "Redraw the sections", activity: "Editing 4 sheets", progress: 62, details: <ToolCall title="Lowering the roof line" state="input-available" /> }, { agent: vera, state: "thinking", task: "Check the stair widths" }, { agent: omar, state: "speaking", task: "Write to 3 consultants", activity: "Letter 2 of 3", progress: 38 }]} /> },
          { value: "activity", label: "Activity", content: <ActivityLog entries={activity} /> },
        ]}
      >
        <AgentChat
          key={agentId}
          agent={agent}
          messages={isNadia ? demo.messages : (OTHERS[agentId] ?? [])}
          status={isNadia ? demo.status : "ready"}
          onSend={(m) => (setAgentId("nadia"), demo.onSend(m))}
          onStop={demo.onStop}
          onApproval={demo.onApproval}
          tools={{ ...toolCopy, readAreas: { title: () => "Read the area schedule" } }}
          suggestions={["Test massing under the new height limit", "Compare daylight in the three best options"]}
          composer={{ attachments: true, tools: <AutonomySelect value={autonomy} onValueChange={setAutonomy} /> }}
        />
      </AgentWorkspace>
      <Dialog open={building} onOpenChange={setBuilding}>
        <DialogContent title="Create an agent" description="Give it a form, a job and limits." className="max-w-3xl">
          <AgentBuilder defaultValue={{ id: "new-agent", name: "", role: "", instructions: "", autonomy: "ask-changes", tools: permissions }} onSaveFile={onSaveFile} onSave={(d) => (setBuilding(false), announce(`${d.name} created`))} />
        </DialogContent>
      </Dialog>
    </>
  )
}
