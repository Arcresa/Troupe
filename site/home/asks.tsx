import * as React from "react"
import { spread, useTheme } from "@/hooks/troupe/use-theme"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Approval, type ApprovalDecision } from "@/components/troupe/approval"
import { Button, focusRing } from "@/components/troupe/button"
import { DitherField } from "@/components/troupe/dither"
import { UndoNotice } from "@/components/troupe/undo-notice"
import { cn } from "@/lib/utils"
import { ITEMS } from "../lib"
import { tight, title, useStory } from "./story"

const PARTS = ["approval", "question", "undo-notice", "hold-button", "autonomy-picker", "tool-permissions"]
/** A real question with a real effect: a yes changes this page, a no does not, and a yes can be taken back. */
export function Asks() {
  const { me } = useStory()
  const { dark, flipTheme } = useTheme()
  const [said, say] = React.useState<ApprovalDecision | null>(null)
  const to = React.useRef(dark ? "light" : "dark")
  if (!said) to.current = dark ? "light" : "dark"
  const box = React.useRef<HTMLDivElement>(null)
  const turn = () => {
    const r = box.current!.getBoundingClientRect()
    spread(flipTheme, { x: r.left + r.width / 2, y: r.top + r.height / 2 })
  }
  return (
    <section id="in-asks" aria-labelledby="asks-h" className="relative">
      <AgentScope agent={me} state={said ? "done" : "waiting"} className="relative grid min-h-[44rem] content-center gap-12 overflow-hidden bg-agent-solid px-5 py-20 text-agent-on-solid sm:px-10 lg:min-h-[100cqh] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center xl:px-14">
        <DitherField from="end" strength={0.6} className="text-agent-on-solid/40 max-lg:hidden" />
        <div className="relative grid gap-7">
          <h2 id="asks-h" tabIndex={-1} className={cn(title, "max-w-[7ch] text-[clamp(3.25rem,10vw,10rem)]", tight)}>It asks first</h2>
          <p className="max-w-[36ch] text-lg text-pretty">Whatever others would notice waits for a yes. This one is real: it changes the page you are reading.</p>
          <ul role="list" aria-label="Parts" className="flex flex-wrap gap-x-5 gap-y-1">{PARTS.map((n) => <li key={n}><a href={`#components-${n}`} className={cn("inline-flex min-h-8 items-center rounded-sm font-medium underline decoration-1 underline-offset-4 hover:decoration-2", focusRing, "focus-visible:outline-current")}>{ITEMS[n].title}</a></li>)}</ul>
        </div>
        <div ref={box} className="relative grid w-full max-w-xl gap-3 justify-self-center bg-background p-3 text-foreground shadow-float">
          <Approval
            headingLevel={3} title={`May I turn this page ${to.current}?`} reason={to.current === "dark" ? "It is easier on the eyes in the evening. Nothing else changes." : "It is easier to read in the sun. Nothing else changes."}
            facts={[{ label: "Where", value: "Every page of this preview" }, { label: "For how long", value: "Until you change it again" }]} approveLabel={`Yes, make it ${to.current}`} denyLabel="Leave it as it is"
            decision={said} onDecide={(d) => (say(d), d.approved && turn())}
          />
          {said?.approved && <UndoNotice title={`The page is ${to.current}`} detail="You can still change your mind" seconds={15} onUndo={turn} />}
          {said && <Button variant="ghost" size="sm" className="justify-self-start" onClick={() => say(null)}>Ask me again</Button>}
        </div>
      </AgentScope>
    </section>
  )
}
