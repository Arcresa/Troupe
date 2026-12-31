import * as React from "react"
import { AGENT_STATE_INFO, AGENT_STATES } from "@/lib/troupe/agent"
import { AVATAR_STYLES, encodeRecipe, recipeFromSeed, resolveRecipe } from "@/lib/troupe/avatar-engine"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { AvatarStudio } from "@/components/troupe/avatar-studio"
import { Button } from "@/components/troupe/button"
import { CodeBlock } from "@/components/troupe/code-block"
import { cast, nadia, suki } from "../../stories/cast"
import { saveFile, Sheet, Sheets, Specimen } from "../lib"

const STYLE: Record<string, [string, string]> = {
  blocks: ["Blocks", "Separate volumes on one plot, like a city quarter."],
  terraces: ["Terraces", "Whole floors that step back. Every edge is a storey."],
  vaults: ["Vaults", "Domes on a grid, from one large one to a field of them."],
  stairs: ["Stairs", "Steps that climb round a core."],
  shell: ["Shell", "One folded roof over everything."],
  fins: ["Fins", "Thin parallel walls, with light between them."],
}
const CRAFT: [string, string][] = [
  ["The sun is real", "Every form is a height map with a sun. Shadows are cast, not painted, so a low sun gives long ones."],
  ["Movement comes in steps", "Ten sharp pictures a second, like a turntable. Nothing glides, so nothing blurs."],
  ["Changes go through the dots", "A new state dissolves in dot by dot. A new form comes through a mosaic of larger and larger blocks."],
  ["Rest means still", "An agent with nothing to do does not move at all. When something moves, something is happening."],
]

/** One agent through a working day, so transitions can be judged, not only poses. */
function Rehearsal() {
  const day = ["listening", "thinking", "working", "speaking", "waiting", "done"] as const
  const [i, setI] = React.useState(0)
  const [on, setOn] = React.useState(true)
  React.useEffect(() => {
    if (!on) return
    const t = setTimeout(() => setI((n) => (n + 1) % day.length), 2800)
    return () => clearTimeout(t)
  }, [i, on, day.length])
  return (
    <AgentScope agent={suki} state={day[i]} className="grid justify-items-center gap-6 dark bg-background p-8 text-foreground">
      <AgentAvatar agent={suki} state={day[i]} size={320} interactive className="h-auto! max-w-full" />
      <AgentStateLabel state={day[i]} className="text-base" />
      <Button size="sm" variant="outline" onClick={() => setOn(!on)}>{on ? "Hold this state" : "Carry on"}</Button>
    </AgentScope>
  )
}

const WALL = Array.from({ length: 168 }, (_, i) => { const r = recipeFromSeed(`wall-${i}`); return { code: encodeRecipe(r), name: `Form ${i + 1}` } })

export function Avatars() {
  // A form taken from the wall starts the studio again with that form.
  const [form, setForm] = React.useState({ code: nadia.avatar as string, name: "Nadia" })
  return (
    <Sheets title="Avatar studio" intro="The same name always gives the same form. Lock what you like, shuffle the rest, and save one short code.">
      <Sheet title="Design one" plain><AvatarStudio key={form.code} name={form.name} defaultValue={form.code} onSaveFile={saveFile} relatives={14} /></Sheet>
      <Sheet title="Or take one from the wall" text="Press a form to put it on the studio's table." dark>
        <ul role="list" className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-1.5">
          {WALL.map((f) => <li key={f.code}><Button variant="ghost" aria-pressed={form.code === f.code} aria-label={f.name} onClick={() => { setForm(f); document.getElementById("s-design-one")?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }) }} className="block h-auto w-full rounded-none border border-transparent p-0 hover:border-foreground aria-pressed:border-foreground"><AgentAvatar agent={{ id: f.code, name: f.name }} recipe={resolveRecipe(f.code)} size={72} decorative className="h-auto! w-full!" /></Button></li>)}
        </ul>
      </Sheet>
      <Sheet title="Nine states, one building"><div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 xl:grid-cols-2"><Rehearsal /><dl className="grid content-center gap-5">{CRAFT.map(([t, d]) => <div key={t} className="grid grid-cols-[minmax(0,1fr)] gap-1"><dt className="font-heading text-lg font-semibold">{t}</dt><dd className="text-quiet">{d}</dd></div>)}</dl></div></Sheet>
      <Sheet title="Read it from across the room" text="People learn them once. Avatars, labels, tool calls, plans and whole teams all use the same set.">
        <ul role="list" className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
          {AGENT_STATES.map((s) => (
            <li key={s} className="grid grid-cols-[minmax(0,1fr)] content-start gap-2.5"><AgentAvatar agent={cast[0]} state={s} size={128} decorative className="h-auto! max-w-full" /><AgentScope agent={cast[0]}><AgentStateLabel state={s} className="text-base" /></AgentScope><p className="max-w-[32ch] text-sm text-quiet">{AGENT_STATE_INFO[s].meaning}</p></li>
          ))}
        </ul>
      </Sheet>
      <Sheet title="Six ways to build">
        {AVATAR_STYLES.map((style) => (
          <div key={style} className="grid grid-cols-[minmax(0,1fr)] gap-3 border-t border-border pt-4"><div className="flex flex-wrap items-baseline gap-x-3"><h3 className="font-heading text-lg font-semibold">{STYLE[style][0]}</h3><p className="text-sm text-quiet">{STYLE[style][1]}</p></div><div className="flex flex-wrap gap-2">{Array.from({ length: 7 }, (_, i) => { const r = recipeFromSeed(`${style}-${i + 3}`, { style }); return <AgentAvatar key={i} agent={{ id: encodeRecipe(r), name: `${STYLE[style][0]} ${i + 1}` }} state={(["idle", "working", "idle", "thinking", "idle", "speaking", "idle"] as const)[i]} size={74} /> })}</div></div>
        ))}
      </Sheet>
      <Sheet title="Use it anywhere" text="In React the avatar moves by itself. On a server the same engine returns a plain SVG for emails, icons and share images. Codes are permanent, and a test fails if a change would alter an existing form.">
        <Specimen of="voice/FollowsVoice" />
        <CodeBlock title="In React" code={`<AgentAvatar\n  agent={{ id: "nadia", name: "Nadia" }}\n  state="thinking"\n/>`} />
        <CodeBlock title="On a server" code={`import { avatarToSvg, resolveRecipe } from "@/lib/troupe/avatar-engine"\n\navatarToSvg(resolveRecipe("nadia"), { size: 128, title: "Nadia" })\n\n// A few seconds of acting, recorded as one file\navatarToSvg(recipe, { state: "working", animated: true })`} />
        <CodeBlock title="Your brand colour" code={`recipeFromSeed("nadia", { tone: "#1F6FEB" })`} />
      </Sheet>
    </Sheets>
  )
}
