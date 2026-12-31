import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Slider } from "@/components/troupe/slider"
import { VoiceBar } from "@/components/troupe/voice-bar"
import { VoiceLevels } from "@/components/troupe/voice-levels"
import { omar, suki } from "./cast"

const meta: Meta = { title: "Voice", decorators: [(Story) => <AgentScope agent={omar} className="max-w-xl"><Story /></AgentScope>] }
export default meta
type S = StoryObj
const sample = Array.from({ length: 24 }, (_, i) => Math.abs(Math.sin(i / 2) * Math.sin(i / 5)))

export const Levels: S = { render: () => <VoiceLevels levels={sample} /> }
export const CallControls: S = { render: function V() { const [m, sm] = React.useState(false); const [c, sc] = React.useState(true); return <VoiceBar muted={m} onMutedChange={sm} captions={c} onCaptionsChange={sc} onEnd={() => {}} /> } }
/** The form follows a real loudness value from 0 to 1. */
export const FollowsVoice: S = { render: function L() { const [v, set] = React.useState(0.5); return <div className="flex flex-wrap items-center gap-6"><AgentAvatar agent={suki} state="speaking" level={v} size={160} /><div className="grid w-48 gap-2 text-sm"><span aria-hidden>Loudness</span><Slider label="Loudness" value={[v]} min={0} max={1} step={0.05} onValueChange={([n]) => set(n)} formatValue={(n) => `${Math.round(n * 100)}%`} /></div></div> } }
