import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { encodeRecipe, recipeFromSeed } from "@/lib/troupe/avatar-engine"
import { isStill } from "@/hooks/troupe/use-steps"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentHouse, type HouseRoom } from "@/components/troupe/agent-house"
import { AgentScope } from "@/components/troupe/agent-scope"
import { focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"
import { CATEGORIES, ITEMS, PAGES, useWide } from "../lib"
import { tight, title, useStory } from "./story"

/** Who looks after which group of the kit, from the roof down. */
const FLOORS: [string, [group: string, keeper: string, width?: number][]][] = [
  ["Attic", [["art", "Mila", 1.3], ["theme", "Noor"], ["voice", "Juno", 0.8]]],
  ["Fourth floor", [["identity", "Ines"], ["conversation", "", 1.3], ["content", "Vault"]]],
  ["Third floor", [["ways", "Porto", 1.3], ["decisions", "Omar"], ["control", "Zuri"]]],
  ["Second floor", [["work", "Kenji"], ["evidence", "Vera"], ["code", "Axis"], ["life", "Suki"]]],
  ["First floor", [["studio", "Nadia", 1.2], ["charts", "Bruno"], ["forms", "Mies", 1.3]]],
  ["Ground floor", [["overlays", "Eaves"], ["actions", "Pia"], ["navigation", "Lobo"], ["layout", "Finn"]]],
  ["Cellar", [["apps", "Quay", 1.2], ["pages", "Arca"], ["blocks", "Stig"]]],
]
const keeper = (name: string): Agent => ({ id: `room-${name}`, name, avatar: encodeRecipe(recipeFromSeed(name.toLowerCase())) })
const listOf = (group: string) => PAGES.filter((n) => ITEMS[n].category === group)
const ALL = FLOORS.flatMap(([, rooms]) => rooms.map(([g]) => g))

/** The kit as a house at night: every group has a room, somebody who looks after it, and a lamp. A press looks inside. */
export function House() {
  const { me } = useStory()
  const wide = useWide()
  const [at, set] = React.useState("conversation")
  const [lit, light] = React.useState(["conversation", "art", "work", "ways", "forms", "code", "apps"])
  React.useEffect(() => {
    // Now and then somebody goes to bed, and somebody else gets up.
    const t = setInterval(() => !isStill() && !document.hidden && light((l) => { const next = ALL[Math.floor(Math.random() * ALL.length)]; return l.includes(next) ? l.filter((x) => x !== next || l.length < 6) : [...l.slice(l.length > 9 ? 1 : 0), next] }), 1900)
    return () => clearInterval(t)
  }, [])
  const floors = FLOORS.map(([name, rooms]) => ({ id: name, name, rooms: rooms.map(([group, who, width]): HouseRoom => ({ id: group, name: CATEGORIES.find(([id]) => id === group)![1], agent: who ? keeper(who) : me, state: group === at || lit.includes(group) ? "working" : "idle", activity: `${listOf(group).length} parts`, width })) }))
  // On a phone two rooms lie side by side, whatever floor they were on.
  const all = floors.flatMap((f) => f.rooms.map((r) => ({ ...r, width: 1 })))
  const small = Array.from({ length: Math.ceil(all.length / 2) }, (_, i) => ({ id: String(i), name: "", rooms: all.slice(i * 2, i * 2 + 2) }))
  const room = floors.flatMap((f) => f.rooms).find((r) => r.id === at)!
  const list = listOf(at)
  return (
    <section id="in-house" aria-labelledby="house-h" className="dark relative bg-background text-foreground">
      <div className="grid gap-x-12 gap-y-10 px-5 pt-16 pb-24 sm:px-10 sm:pt-24 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] xl:px-14">
        <div className="lg:col-span-2 lg:flex lg:items-end lg:justify-between lg:gap-10"><h2 id="house-h" tabIndex={-1} className={cn(title, "max-w-[9ch] text-[clamp(2.75rem,7.6vw,7.5rem)]", tight)}>It finds company</h2><p className="max-w-[38ch] pt-6 text-lg text-pretty text-quiet lg:pb-2">{me.name} lives here now, with {ALL.length - 1} others. Each looks after one group of the kit. Press a room to see what is in it.</p></div>
        <AgentHouse label="The kit" floors={wide ? floors : small} value={at} onValueChange={set} className="max-lg:order-last max-lg:[&_.tp-room]:min-h-24 max-lg:[&_.tp-room]:min-w-0 max-lg:[&_canvas]:size-14! lg:[&_.tp-room]:min-h-30" />
        <AgentScope agent={room.agent} state="working" asChild>
          <div aria-live="polite" className="grid content-start gap-6 self-start lg:sticky lg:top-10">
            <div className="flex items-center gap-4"><AgentAvatar agent={room.agent} state="working" size={96} frame="none" decorative className="shrink-0" /><div className="grid gap-1"><h3 className="font-heading text-3xl leading-tight font-semibold">{room.name}</h3><p className="text-quiet">{room.agent!.name} looks after {list.length} parts</p></div></div>
            <p className="max-w-[36ch] text-lg text-pretty">{CATEGORIES.find(([id]) => id === at)![2]}</p>
            <ul key={at} role="list" className="tp-word flex flex-wrap gap-x-4 gap-y-1">{list.map((n) => <li key={n}><a href={`#components-${n}`} className={cn("inline-flex min-h-7 items-center rounded-sm text-quiet underline-offset-4 hover:text-foreground hover:underline", focusRing)}>{ITEMS[n].title}</a></li>)}</ul>
          </div>
        </AgentScope>
      </div>
    </section>
  )
}
