import * as React from "react"
import { ArrowRight } from "lucide-react"
import { AGENT_STATE_INFO, type AgentState } from "@/lib/troupe/agent"
import { encodeRecipe, recipeFromSeed, resolveRecipe } from "@/lib/troupe/avatar-engine"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Button } from "@/components/troupe/button"
import { DitherField } from "@/components/troupe/dither"
import { InputGroup, InputGroupInput } from "@/components/troupe/input-group"
import { Segmented } from "@/components/troupe/segmented"
import { cn } from "@/lib/utils"
import { useWide } from "../lib"
import { STATES, tight, title, useStory } from "./story"

const NAMES = ["Kenji", "Plaza", "Ines", "Juno", "Mila", "Noor", "Vault", "Omar", "Zuri"]
/** A wall of agents. A name changes every one of them, dot by dot. */
export function Forms() {
  const wide = useWide()
  const { name, setName, seed, recipe, me } = useStory()
  const [state, setState] = React.useState<AgentState>("idle")
  const [cols, rows, big] = wide ? [12, 6, 4] : [6, 7, 4]
  const free = cols * rows - big * big
  const wall = React.useMemo(() => Array.from({ length: free }, (_, i) => encodeRecipe(recipeFromSeed(`${seed}-${i}`))), [seed, free])
  return (
    <section id="in-form" data-part="forms" aria-labelledby="forms-h" className="dark relative bg-background text-foreground">
      <AgentScope tone={recipe.tone}>
        <div className="relative overflow-hidden px-5 pt-16 pb-10 sm:px-10 sm:pt-24 sm:pb-14 xl:px-14">
          <DitherField from="end" strength={0.7} className="text-agent" />
          <div className="relative flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
            <h2 id="forms-h" tabIndex={-1} className={cn(title, "max-w-[12ch] text-[clamp(2.75rem,7.6vw,7.5rem)]", tight)}>It gets a form, and a name</h2>
            <InputGroup className="min-h-14 w-full max-w-md border-input bg-background pe-1.5!"><InputGroupInput aria-label="Agent name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Type a name" autoComplete="off" spellCheck={false} maxLength={40} className="text-lg" /><Button size="lg" className="h-11 px-5 text-sm" onClick={() => setName(NAMES.filter((n) => n !== name)[Math.floor(Math.random() * (NAMES.length - 1))])}>Surprise me</Button></InputGroup>
          </div>
        </div>
        <div className="grid border-t border-border" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          <div className="relative" style={{ gridColumn: wide ? "5 / span 4" : "2 / span 4", gridRow: "2 / span 4" }}>
            <AgentAvatar agent={me} recipe={recipe} state={state} size={420} frame="none" interactive className="block h-auto! w-full!" />
            <span className="absolute start-3 top-3 bg-background px-1.5 py-1 font-medium text-agent-ink">{me.name}</span>
          </div>
          {wall.map((c, i) => <AgentAvatar key={i} agent={{ id: `w${i}`, name: "" }} recipe={resolveRecipe(c)} size={96} decorative frame="none" className="h-auto! w-full!" />)}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-5 border-t border-border px-5 py-6 sm:px-10 xl:px-14">
          <p className="min-w-60 flex-1 text-lg text-pretty text-quiet"><span className="text-foreground">{me.name}</span> comes along to the end of this page. Give it another name whenever you like.</p>
          <Segmented label="State" value={state} onValueChange={(v) => setState(v as AgentState)} options={STATES.map((s) => ({ value: s, label: AGENT_STATE_INFO[s].label }))} className="max-w-full overflow-x-auto" />
          <Button asChild variant="outline" size="lg"><a href="#avatars">Shape one by hand <ArrowRight aria-hidden className="rtl:rotate-180" /></a></Button>
        </div>
      </AgentScope>
    </section>
  )
}
