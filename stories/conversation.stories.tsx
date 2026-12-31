import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AutonomySelect } from "@/components/troupe/autonomy-select"
import { ContextMeter } from "@/components/troupe/context-meter"
import { ModelSelect } from "@/components/troupe/model-select"
import type { Autonomy } from "@/components/troupe/autonomy-picker"
import { Composer } from "@/components/troupe/composer"
import { Suggestions } from "@/components/troupe/suggestions"
import { Conversation } from "@/components/troupe/conversation"
import { AgentMessage } from "@/components/troupe/agent-message"
import { MessageActions } from "@/components/troupe/message-actions"
import { UserMessage } from "@/components/troupe/user-message"
import { MessageParts } from "@/components/troupe/message-parts"
import { EmptyState } from "@/components/troupe/empty-state"
import { Notice } from "@/components/troupe/notice"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { Button } from "@/components/troupe/button"
import { Response } from "@/components/troupe/response"
import { answer, askSend, nadia, reasoning, toolCopy, vera } from "./cast"

const meta: Meta = { title: "Conversation", parameters: { layout: "padded" } }
export default meta
type S = StoryObj

/** People get a bubble. Agents write on the open page, because a reply can hold anything. */
export const Messages: S = {
  render: function Messages() {
    const [f, setF] = React.useState<"good" | "bad" | null>(null)
    return (
      <div className="grid max-w-2xl gap-6">
        <UserMessage>Can the library work under the new height limit?</UserMessage>
        <AgentMessage agent={nadia}><Response>{answer}</Response><MessageActions text={answer} onRetry={() => {}} feedback={f} onFeedback={setF} /></AgentMessage>
        <AgentMessage agent={vera} state="thinking" activity="Checking the height rule" />
      </div>
    )
  },
}
export const Markdown: S = { render: () => <Response className="max-w-2xl">{`## What changed\n\nThe model now reads the height rule from the city, so \`limit\` is never typed by hand.\n\n1. Options that are too tall say by how much\n2. The floor area stays visible\n\n> The planning office may change the rule again in spring.\n\n\`\`\`ts\n// Reads the rule, and falls back to the old one\nconst limit = await city.rule("quay.height") ?? 18\nif (roof > limit) report(roof - limit)\n\`\`\`\n\nSee the [release notes](https://example.com/notes).`}</Response> }
/** While text streams, half-written markdown is closed so tables and bold never flicker. */
export const Streaming: S = {
  render: function Streaming() {
    const [n, setN] = React.useState(80)
    React.useEffect(() => {
      if (n >= answer.length) return
      const t = setTimeout(() => setN(n + 7), 60)
      return () => clearTimeout(t)
    }, [n])
    return <div className="grid max-w-2xl justify-items-start gap-4"><AgentMessage agent={nadia} state={n < answer.length ? "speaking" : "idle"} className="w-full"><Response streaming={n < answer.length}>{answer.slice(0, n)}</Response></AgentMessage><Button variant="outline" size="sm" onClick={() => setN(0)}>Play again</Button></div>
  },
}
/** Follows new text only while you are at the end. Scroll up and it waits. */
export const ScrollingHistory: S = {
  render: () => <div className="flex h-96 max-w-2xl rounded-lg border border-border"><Conversation agentName="Nadia">{Array.from({ length: 6 }, (_, i) => <React.Fragment key={i}><UserMessage>{["What about the terraces?", "How much is missing?", "Is the core deep enough?", "What about shade on the quay?", "Can we go lower?", "Who should see it first?"][i]}</UserMessage><AgentMessage agent={nadia}><Response>{["Terraces are a good second choice.", "They fall 150 m² short of the brief.", "Yes. Both stairs and the lift fit.", "The quay is in sun until four in the afternoon.", "Yes, to 13.8 metres, but you lose a reading room.", "The structural engineer, then daylight."][i]}</Response></AgentMessage></React.Fragment>)}</Conversation></div>,
}
export const MessageBox: S = {
  render: function MessageBox() {
    const [status, setStatus] = React.useState<"ready" | "streaming">("ready")
    const [auto, setAuto] = React.useState<Autonomy>("ask-changes")
    const [model, setModel] = React.useState("large")
    return <Composer className="max-w-2xl" agentName="Nadia" attachments status={status} onSubmit={() => setStatus("streaming")} onStop={() => setStatus("ready")} tools={<><AutonomySelect value={auto} onValueChange={setAuto} /><ModelSelect value={model} onValueChange={setModel} models={[{ value: "large", label: "Careful", description: "Slower, better at long tasks" }, { value: "small", label: "Quick", description: "Fast answers, lower cost" }]} /><ContextMeter used={86000} limit={200000} parts={[{ label: "Conversation", tokens: 41000 }, { label: "Files", tokens: 32000 }, { label: "Instructions", tokens: 13000 }]} onCompact={() => {}} /></>} />
  },
}
export const FirstMessages: S = { render: () => <Suggestions items={["Test massing under the new height limit", "How much floor area did we lose?", "Draft a note to the structural engineer"]} onSelect={() => {}} /> }
export const Empty: S = { render: () => <EmptyState picture={<AgentAvatar agent={nadia} size={112} decorative />} title="What should Nadia study?">She tests massing against the brief and the rules, and asks before contacting anyone.</EmptyState> }
export const Notices: S = { render: () => <div className="grid max-w-xl gap-3"><Notice title="Nadia is using last week's site survey" /><Notice kind="warning" title="Two options are too tall">They were left out of the comparison. Ask Nadia to include them if the limit may change.</Notice><Notice kind="error" title="Suki can't open the weather file" actions={<Button size="sm" variant="outline">Sign in again</Button>}>The licence ended yesterday. Sign in once and she will carry on where she stopped.</Notice></div> }
/** Pass a UIMessage's parts straight in. Each tool can bring its own words. */
export const FromAiSdk: S = { name: "From AI SDK parts", render: () => <div className="max-w-2xl"><AgentMessage agent={nadia} state="waiting"><MessageParts tools={toolCopy} parts={[{ type: "step-start" }, { type: "reasoning", text: reasoning, state: "done" }, { type: "tool-testMassing", toolCallId: "1", state: "output-available", input: { limit_m: 15 }, output: { tested: 9 } }, { type: "text", text: "Three stay under the limit. I'd like to send them to the consultants." }, { type: "source-url", url: "https://example.com/quay-height", title: "City notice" }, askSend]} /></AgentMessage></div> }
