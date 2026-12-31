import * as React from "react"
import type { Agent, AgentState } from "@/lib/troupe/agent"
import { type AvatarRecipe, encodeRecipe, recipeFromSeed } from "@/lib/troupe/avatar-engine"
import { adding } from "../repo"

/* The home is one story: an agent is built in front of you, from a single dot to a whole screen. Whoever names it in
   the third chapter meets it again in every one that follows. The kit is the subject; there is no product here. */

export const CHAPTERS = [
  { id: "in-start", title: "Start" },
  { id: "in-dot", title: "It starts with a dot" },
  { id: "in-form", title: "It gets a form" },
  { id: "in-answers", title: "It answers" },
  { id: "in-pictures", title: "It draws" },
  { id: "in-work", title: "It gets to work" },
  { id: "in-asks", title: "It asks first" },
  { id: "in-house", title: "It finds company" },
  { id: "in-ways", title: "It works your way" },
  { id: "in-screen", title: "It becomes a screen" },
  { id: "in-yours", title: "It is yours" },
]
export const COMMAND = adding("all")
export const title = "font-heading font-medium text-balance outline-none"
export const tight = "leading-[0.92]"
export const STATES: AgentState[] = ["idle", "thinking", "working", "waiting", "done"]

interface Story { name: string; setName: (name: string) => void; seed: string; recipe: AvatarRecipe; me: Agent }
const StoryContext = React.createContext<Story | null>(null)
export const useStory = () => React.useContext(StoryContext)!
/** Remembered while the page is open, so that it is still there after a look at another page. */
let named = ""
export function StoryProvider({ children }: { children: React.ReactNode }) {
  const [name, set] = React.useState(named)
  const [seed, setSeed] = React.useState(named.trim().toLowerCase() || "tom")
  React.useEffect(() => {
    named = name
    const t = setTimeout(() => setSeed(name.trim().toLowerCase() || "tom"), 220)
    return () => clearTimeout(t)
  }, [name])
  const recipe = React.useMemo(() => recipeFromSeed(seed), [seed])
  const me = React.useMemo<Agent>(() => ({ id: "mine", name: name.trim() || "Tom", avatar: encodeRecipe(recipe) }), [name, recipe])
  return <StoryContext.Provider value={{ name, setName: set, seed, recipe, me }}>{children}</StoryContext.Provider>
}
