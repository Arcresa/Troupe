import * as React from "react"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Artwork } from "@/components/troupe/artwork"
import { Button, focusRing } from "@/components/troupe/button"
import { Diagram } from "@/components/troupe/diagram"
import { Formula } from "@/components/troupe/formula"
import { type GroupedPhoto, PhotoGroup } from "@/components/troupe/photo-group"
import { Question } from "@/components/troupe/question"
import { SheetPreview } from "@/components/troupe/sheet-preview"
import { Tide } from "@/components/troupe/tide"
import { TideField } from "@/components/troupe/tide-field"
import { cn } from "@/lib/utils"
import { CATEGORIES, ITEMS, PAGES } from "../lib"
import { tight, title, useStory } from "./story"

const TOTAL = PAGES.length
const HOW = `flowchart LR
  one[One command] --> same{Fits?}
  same -->|Yes| ship([Use it])
  same -->|No| change[Change it]
  change --> ship`
const DOTS = String.raw`\operatorname{dot}(x, y) = \begin{cases} 1 & \text{if } \operatorname{light}(x, y) > B_{8}\,[\,x \bmod 8,\; y \bmod 8\,] \\ 0 & \text{otherwise} \end{cases}`
const COUNTS = CATEGORIES.map(([id, title]) => [title, PAGES.filter((n) => ITEMS[n].category === id).length] as [string, number])
const WALL: GroupedPhoto[] = ([["sun", "signal", 1.6], ["arches", "ochre", 0.8], ["waves", "glass", 1.3], ["contours", "verdigris", 1], ["tiles", "iris", 1.5]] as const).map(([kind, tone, ratio]) => ({ id: kind, ratio, title: `${kind[0].toUpperCase()}${kind.slice(1)}, grown from “Troupe”`, content: <Artwork kind={kind} seed="Troupe" tone={tone} ratio={ratio} className="h-full" /> }))
const PLACES = [{ value: "avatars", label: "Shape an agent", description: "Type a name, and it gets a form" }, { value: "artworks", label: "Make a picture", description: "From any word" }, { value: "components", label: `Look through ${TOTAL} parts`, description: "Each with its props and its code" }]
/** What can be asked, and what comes back. Every answer is about the kit, and made of its parts. */
const ASKS: { ask: string; say: string; show: () => React.ReactNode }[] = [
  { ask: "Draw it", say: "This is how a part gets into your project.", show: () => <Diagram title="From here to yours" code={HOW} maxHeight={330} /> },
  { ask: "Calculate it", say: "Every dot on this page is decided by one line.", show: () => <Formula display>{DOTS}</Formula> },
  { ask: "Count it", say: `${TOTAL} parts, in ${COUNTS.length} groups. Mark a few numbers to add them up.`, show: () => <SheetPreview name="Parts.xlsx" maxHeight={270} sheets={[{ name: "Groups", rows: [["Group", "Parts"], ...COUNTS, [{ value: "Together", strong: true }, { value: TOTAL, formula: `=SUM(B2:B${COUNTS.length + 1})`, strong: true }]] }]} /> },
  { ask: "Show me", say: "Five pictures, all grown from one word.", show: () => <PhotoGroup label="Grown from “Troupe”" photos={WALL} /> },
  { ask: "Ask me", say: "It depends on what you need.", show: () => <Question question="Where do you want to begin?" options={PLACES} onAnswer={([to]) => (location.hash = to)} /> },
]
/** An answer is not only words. Each one is carried in by the tide, in the colours of the agent that gives it. */
export function Answers() {
  const { me } = useStory()
  const [at, setAt] = React.useState(0)
  const [busy, setBusy] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  const { say, show } = ASKS[at]
  const ask = (i: number) => {
    if (i === at) return
    setAt(i)
    setBusy(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setBusy(false), 1300)
  }
  return (
    <section id="in-answers" data-part="answers" aria-labelledby="answers-h" className="relative isolate border-t border-border bg-background">
      <AgentScope agent={me} state={busy ? "speaking" : "idle"} className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="grid content-between gap-10 px-5 pt-16 pb-8 sm:px-10 sm:pt-24 lg:pb-14 xl:px-14">
          <h2 id="answers-h" tabIndex={-1} className={cn(title, "max-w-[8ch] text-[clamp(2.75rem,6.4vw,6.5rem)]", tight)}>It answers in any form</h2>
          <div role="group" aria-label="Ask for" className="flex flex-wrap gap-x-6 gap-y-1 lg:grid lg:justify-items-start">
            {ASKS.map((a, i) => <Button key={a.ask} variant="bare" aria-pressed={i === at} onClick={() => ask(i)} className={cn("flex min-h-11 items-center gap-3 rounded-sm font-heading text-2xl font-medium transition-colors sm:text-3xl", i === at ? "text-foreground" : "text-quiet hover:text-foreground", focusRing)}><span aria-hidden className={cn("size-3 border border-current transition-colors", i === at && "border-agent bg-agent")} />{a.ask}</Button>)}
          </div>
        </div>
        <div className="relative isolate grid min-h-[36rem] content-center overflow-hidden bg-[#0e0e0d] px-4 py-12 sm:px-10 lg:min-h-[44rem]">
          <TideField shape="edges" level={busy ? 1 : 0.62} speed={busy ? 2 : 0.7} className="-z-10" />
          <Tide of={at} look="wave" duration={760} from="start" className="mx-auto w-full max-w-2xl">
            <div className="grid gap-4 rounded-lg bg-background p-4 text-foreground sm:p-6">
              <p className="flex min-h-12 items-center gap-3 text-[15px]"><AgentAvatar agent={me} state={busy ? "speaking" : "idle"} size={48} decorative className="shrink-0" /><span role="status">{say}</span></p>
              <div className="grid min-h-72 min-w-0 content-center">{show()}</div>
            </div>
          </Tide>
        </div>
      </AgentScope>
    </section>
  )
}
