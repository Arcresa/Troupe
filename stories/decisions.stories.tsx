import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Approval, type ApprovalDecision } from "@/components/troupe/approval"
import { Question } from "@/components/troupe/question"
import { inbox, nadia, bruno } from "./cast"

const meta: Meta = { title: "Decisions" }
export default meta
type S = StoryObj

/** The agent stops and puts its hand up. The title carries the real size of the action, and the button names the act. */
export const ApprovalRequest: S = {
  render: function A() {
    const [d, setD] = React.useState<ApprovalDecision | null>(null)
    const { id: _, agent, waiting: __, ...ask } = inbox[0]
    return <AgentScope agent={agent} state="waiting" className="max-w-xl"><Approval {...ask} decision={d} onDecide={setD} /></AgentScope>
  },
}
/** Permanent actions ask twice, and can never be set to always allow. */
export const PermanentAction: S = {
  render: function A() {
    const [d, setD] = React.useState<ApprovalDecision | null>(null)
    const { id: _, waiting: __, agent: ___, ...ask } = inbox[1]
    return <AgentScope agent={bruno} state="waiting" className="max-w-xl"><Approval {...ask} decision={d} onDecide={setD} /></AgentScope>
  },
}
export const AfterDeciding: S = { render: () => <AgentScope agent={nadia} className="grid max-w-xl gap-3"><Approval title="Send the new scheme to 3 consultants?" approveLabel="Send" decision={{ approved: true, always: true }} onDecide={() => {}} /><Approval title="Pay the planning fee to the city?" approveLabel="Pay" decision={{ approved: false }} onDecide={() => {}} /></AgentScope> }
/** A short form in place of another round of chat. */
export const ClarifyingQuestion: S = {
  render: function Q() {
    const [a, setA] = React.useState<string[] | null>(null)
    return <AgentScope agent={nadia} className="max-w-xl"><Question question="What matters most in the new scheme?" other answer={a} onAnswer={setA} onSkip={() => setA([])} options={[{ value: "area", label: "Floor area", description: "Keep all 6,200 m² of the brief" }, { value: "light", label: "Daylight", description: "At least 70% of rooms" }, { value: "quay", label: "Sun on the quay" }]} /></AgentScope>
  },
}
export const ChooseSeveral: S = {
  render: function Q() {
    const [a, setA] = React.useState<string[] | null>(null)
    return <AgentScope agent={nadia} className="max-w-xl"><Question multiple question="Who should get the new scheme?" answer={a} onAnswer={setA} options={[{ value: "k", label: "Structural engineer" }, { value: "g", label: "Daylight consultant" }, { value: "s", label: "Fire safety" }]} /></AgentScope>
  },
}
