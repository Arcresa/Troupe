import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AgentScope } from "@/components/troupe/agent-scope"
import { type Autonomy, AutonomyPicker } from "@/components/troupe/autonomy-picker"
import { AutonomySelect } from "@/components/troupe/autonomy-select"
import { ContextMeter } from "@/components/troupe/context-meter"
import { ModelSelect } from "@/components/troupe/model-select"
import { RunControls } from "@/components/troupe/run-controls"
import { ToolPermissions } from "@/components/troupe/tool-permissions"
import { nadia, permissions } from "./cast"

const meta: Meta = { title: "Control", decorators: [(Story) => <AgentScope agent={nadia} state="working" className="max-w-2xl"><Story /></AgentScope>] }
export default meta
type S = StoryObj

/** Four levels, each described by when the agent will stop and ask. */
export const Autonomy_: S = { name: "Autonomy", render: function A() { const [v, set] = React.useState<Autonomy>("ask-changes"); return <div className="grid justify-items-start gap-4"><AutonomyPicker value={v} onValueChange={set} className="w-full" /><AutonomySelect value={v} onValueChange={set} /></div> } }
export const Run: S = { render: function R() { const [p, set] = React.useState(false); return <RunControls state="working" activity="Testing 6 of 9 options" facts={["2 min 14 sec", "$0.38"]} paused={p} onPauseChange={set} onStop={() => {}} /> } }
export const Permissions: S = { render: function P() { const [t, set] = React.useState(permissions); return <ToolPermissions tools={t} onChange={(id, permission) => set(t.map((x) => (x.id === id ? { ...x, permission } : x)))} /> } }
export const Memory: S = { render: () => <div className="flex gap-4"><ContextMeter used={42000} limit={200000} parts={[{ label: "Conversation", tokens: 30000 }, { label: "Files", tokens: 12000 }]} /><ContextMeter used={171000} limit={200000} onCompact={() => {}} /></div> }
export const Model: S = { render: function M() { const [v, set] = React.useState("careful"); return <ModelSelect value={v} onValueChange={set} models={[{ value: "careful", label: "Careful", description: "Slower, better at long tasks" }, { value: "quick", label: "Quick", description: "Fast answers, lower cost" }]} /> } }
