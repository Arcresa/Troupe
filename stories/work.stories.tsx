import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Plan } from "@/components/troupe/plan"
import { Reasoning } from "@/components/troupe/reasoning"
import { Checkpoint } from "@/components/troupe/checkpoint"
import { Handoff } from "@/components/troupe/handoff"
import { Team } from "@/components/troupe/team"
import { ToolCall } from "@/components/troupe/tool-call"
import { ToolCallGroup } from "@/components/troupe/tool-call-group"
import { nadia, omar, pixel, plan, reasoning, vera } from "./cast"

const meta: Meta = { title: "Work", decorators: [(Story) => <AgentScope agent={nadia} state="working" className="max-w-xl"><Story /></AgentScope>] }
export default meta
type S = StoryObj

export const Thinking: S = { render: () => <div className="grid gap-4"><Reasoning streaming>{reasoning}</Reasoning><Reasoning seconds={8}>{reasoning}</Reasoning><Reasoning seconds={8} defaultOpen>{reasoning}</Reasoning></div> }
/** Closed, a tool call is a sentence. Open, it is the evidence. */
export const ToolCalls: S = {
  render: () => (
    <div className="grid gap-2">
      <ToolCall title="Preparing a study" state="input-streaming" />
      <ToolCall title="Testing massing options" state="input-available" tool="testMassing" input={{ limit_m: 15, area_m2: 6200 }} />
      <ToolCall title="Compared 9 options" state="output-available" detail="2.1 sec" tool="compareOptions" input={{ by: ["area", "height", "daylight"] }} output={{ best: "Courtyard", height_m: 14.6 }} defaultOpen />
      <ToolCall title="Read the city's notice" state="output-available" detail="0.8 sec" />
      <ToolCall title="Searched the archive" state="output-available" detail="Nothing found" tool="searchArchive" input={{ words: "quay 1911 piles" }} output={[]} />
      <ToolCall title="Fee file not opened" state="output-denied" tool="readFile" input={{ path: "fees.xlsx" }} />
      <ToolCall title="Couldn't open the soil report" state="output-error" tool="fetchPage" input={{ url: "example.net/soil-report" }} errorText="The page asks for a login. Send the PDF instead, or carry on without it." onRetry={() => {}} />
    </div>
  ),
}
export const GroupedCalls: S = { render: () => <ToolCallGroup title="Read 3 documents" state="output-available" defaultOpen><ToolCall title="Read the city's notice" state="output-available" detail="0.8 sec" /><ToolCall title="Read the site survey" state="output-available" detail="1.1 sec" /><ToolCall title="Read the client brief" state="output-available" detail="0.6 sec" /></ToolCallGroup> }
export const PlanInProgress: S = { render: () => <Plan title="Redesign under 15 metres" steps={plan} /> }
/** Before the run starts, people can reorder or remove steps with plain buttons. No dragging needed. */
export const EditablePlan: S = { render: function P() { const [steps, set] = React.useState(plan.map((s) => ({ ...s, status: "todo" as const, note: undefined }))); return <Plan title="Here is what I'll do" steps={steps} onStepsChange={(s) => set(s as typeof steps)} /> } }
export const Agents: S = {
  render: () => <Team members={[
    { agent: pixel, state: "working", task: "Redraw the sections", activity: "Editing 4 sheets", progress: 62, details: <><ToolCall title="Read sheet A-301" state="output-available" /><ToolCall title="Lowering the roof line" state="input-available" /></> },
    { agent: vera, state: "waiting", task: "Check the stair widths", activity: "Two sources disagree" },
    { agent: omar, state: "done", task: "Tell 3 consultants about the change", activity: "Sent 3 emails" },
  ]} />,
}
export const PassingWork: S = { render: () => <Handoff from={nadia} to={vera} brief="Check that the courtyard option still has two ways out." /> }
export const GoBack: S = { render: () => <Checkpoint label="Before the sections changed" time="14:05" loses="Four edited sheets go back to how they were. The conversation after this point is removed." onRestore={() => {}} /> }
