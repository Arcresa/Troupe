import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AGENT_STATE_INFO, AGENT_STATES } from "@/lib/troupe/agent"
import { AVATAR_FRAMES, AVATAR_STYLES, encodeRecipe, recipeFromSeed } from "@/lib/troupe/avatar-engine"
import { TONE_NAMES } from "@/lib/troupe/tones"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentAvatarStack } from "@/components/troupe/agent-avatar-stack"
import { AgentIdentity } from "@/components/troupe/agent-identity"
import { AgentPicker } from "@/components/troupe/agent-picker"
import { AgentSelect } from "@/components/troupe/agent-select"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { AvatarStudio } from "@/components/troupe/avatar-studio"
import { Button } from "@/components/troupe/button"
import { MotionToggle } from "@/components/troupe/motion-toggle"
import { bruno, cast, nadia, omar, pixel, suki, vera } from "./cast"

const meta: Meta<typeof AgentAvatar> = {
  title: "Identity",
  component: AgentAvatar,
  args: { agent: nadia, state: "idle", size: 160, frame: "tile" },
  argTypes: { state: { control: "select", options: AGENT_STATES }, frame: { control: "inline-radio", options: AVATAR_FRAMES }, size: { control: { type: "range", min: 16, max: 320 } }, level: { control: { type: "range", min: 0, max: 1, step: 0.05 } }, recipe: { table: { disable: true } } },
}
export default meta
type S = StoryObj<typeof meta>

/** One agent, any state. Switch the state in the controls: the form stays, its light and movement change. */
export const Avatar: S = {}

/** The main tool. Start from a name, lock what you like, shuffle the rest, then save the short code. */
export const Studio: S = { render: () => <AvatarStudio name="Nadia" defaultValue={nadia.avatar} /> }

export const AllStates: S = {
  render: () => (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(9rem,45%),1fr))] gap-6">
      {AGENT_STATES.map((s, i) => (
        <li key={s} className="grid content-start gap-2">
          <AgentAvatar agent={cast[i % 6]} state={s} size={112} decorative />
          <AgentScope agent={cast[i % 6]}><AgentStateLabel state={s} /></AgentScope>
          <p className="text-[13px] text-quiet">{AGENT_STATE_INFO[s].meaning}</p>
        </li>
      ))}
    </ul>
  ),
}
/** Six ways to build. The same recipe can be drawn in any of them. */
export const Styles: S = {
  render: () => (
    <div className="grid gap-3">
      {AVATAR_STYLES.map((style) => (
        <div key={style} className="flex flex-wrap items-center gap-3">
          <span className="w-16 text-sm capitalize">{style}</span>
          {Array.from({ length: 9 }, (_, i) => { const r = recipeFromSeed(`${style}${i}`, { style }); return <AgentAvatar key={i} agent={{ id: encodeRecipe(r), name: `${style} ${i + 1}` }} size={64} /> })}
        </div>
      ))}
    </div>
  ),
}
export const Tones: S = { render: () => <div className="flex flex-wrap gap-3">{[...TONE_NAMES, "#1F6FEB", "#0F766E"].map((tone) => <div key={tone} className="grid justify-items-center gap-1 text-[13px]"><AgentAvatar recipe={recipeFromSeed("tone", { style: "vaults", plan: 1, profile: 2, modules: 1, cut: 0, tone })} size={72} decorative />{tone}</div>)}</div> }
/** A group reads as one image, and reports the state that matters most. */
export const Stack: S = { render: () => <div className="grid justify-items-start gap-4"><AgentAvatarStack agents={[nadia, omar, vera]} /><AgentAvatarStack size={44} agents={cast.map((a, i) => ({ ...a, state: i === 1 ? "waiting" : "working" }))} /></div> }
export const Identity: S = { render: () => <div className="grid max-w-sm gap-6"><AgentIdentity agent={nadia} state="working" activity="Testing 6 of 9" /><AgentIdentity agent={vera} state="waiting" size="lg" /><AgentIdentity agent={pixel} state="done" size="sm" /></div> }
export const Picker: S = {
  render: function Picker() {
    const [id, setId] = React.useState("nadia")
    const agents = [nadia, { ...bruno, state: "working" as const }, pixel, omar, { ...vera, state: "waiting" as const }, { ...suki, state: "offline" as const }]
    return <div className="grid max-w-3xl gap-6"><AgentPicker label="Choose an agent" agents={agents} value={id} onValueChange={setId} /><div><AgentSelect label="Agent" agents={agents} value={id} onValueChange={setId} /></div></div>
  },
}
/** A scope colours everything inside it. Scopes nest, so a handoff can change colour halfway down a page. */
export const Scope: S = { render: () => <div className="grid gap-3 sm:grid-cols-3">{[nadia, omar, vera].map((a) => <AgentScope key={a.id} agent={a} className="grid gap-3 rounded-lg border border-agent-line bg-agent-soft p-4 text-sm"><span className="font-semibold text-agent-ink">{a.name}'s colour</span><Button variant="agent" size="sm" className="justify-self-start">Main action</Button></AgentScope>)}</div> }
/** Put one of these on any page where agents work for more than five seconds. */
export const PauseMotion: S = { render: () => <div className="flex flex-wrap items-center gap-4"><AgentAvatar agent={nadia} state="working" size={72} /><AgentAvatar agent={omar} state="thinking" size={72} /><MotionToggle variant="outline" /></div> }
/** Large and quiet enough to be the icon of the product itself. */
export const AppIcon: S = { render: () => <AgentAvatar agent={vera} size={256} /> }
