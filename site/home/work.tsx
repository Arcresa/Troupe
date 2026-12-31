import * as React from "react"
import type { AgentState } from "@/lib/troupe/agent"
import { AgentScope } from "@/components/troupe/agent-scope"
import { LiveActivity } from "@/components/troupe/live-activity"
import { MassingModel } from "@/components/troupe/massing-model"
import { ScrollScene } from "@/components/troupe/scroll-scene"
import { Stamp } from "@/components/troupe/stamp"
import { StateMark } from "@/components/troupe/state-mark"
import { cn } from "@/lib/utils"
import api from "../api.json"
import { PAGES, PARTS, useWide } from "../lib"
import { tight, title, useStory } from "./story"

const PROPS = Object.values(PARTS).flat().reduce((n, p) => n + p.props.length, 0)
/** The work is this kit itself, and every number in it is counted, not made up. */
const RUN = [
  { now: "Reading the pattern", done: "Read the pattern", detail: "9 states, 12 colours" },
  { now: "Drawing the parts", done: "Drew the parts", detail: `${PAGES.length} of them` },
  { now: "Naming every prop", done: "Named every prop", detail: PROPS.toLocaleString("en") },
  { now: "Trying each one with keys only", done: "Tried each one with keys only", detail: "No mouse" },
  { now: "Packing the registry", done: "Packed the registry", detail: `${Object.keys(api.items).length} items` },
]
/** Scrolling is time: the agent works through its list, and its own form is built floor by floor while the sun goes round. */
export function Work({ pane }: { pane: React.RefObject<HTMLDivElement | null> }) {
  const wide = useWide()
  const { me } = useStory()
  return (
    <section id="in-work" aria-labelledby="work-h" className="relative border-t border-border bg-background">
      <ScrollScene scroller={wide ? pane : undefined} length={2.4} steps={RUN.length}>
        {(p) => {
          const at = Math.min(1, p / 0.9)
          const i = Math.min(RUN.length - 1, Math.floor(at * RUN.length))
          const over = at >= 1
          const state: AgentState = over ? "done" : "working"
          return (
            <AgentScope agent={me} state={state} className={cn("grid h-full", wide ? "grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" : "grid-rows-[minmax(0,1fr)_auto]")}>
              <div className={cn("flex flex-col justify-center gap-7", wide ? "p-10 pb-24 xl:p-14 xl:pb-24" : "order-2 px-5 pt-6 pb-28")}>
                <h2 id="work-h" tabIndex={-1} className={cn(title, "max-w-[8ch] text-[clamp(2.4rem,6.4vw,6.5rem)]", tight)}>It gets to work</h2>
                <ol className="grid max-w-lg">
                  {RUN.map((r, n) => {
                    const s: AgentState = over || n < i ? "done" : n === i ? "working" : "idle"
                    return <li key={r.now} aria-current={s === "working" ? "step" : undefined} className={cn("flex min-h-10 items-center gap-3 border-t border-border last:border-b sm:min-h-13 sm:text-lg", s === "idle" && "text-quiet")}><StateMark state={s} size={16} className="shrink-0" /><span className={cn("min-w-0 flex-1", s === "working" && "font-medium")}>{s === "done" ? r.done : r.now}</span><span className={cn("shrink-0 text-quiet tabular-nums transition-opacity", s !== "done" && "opacity-0")}>{r.detail}</span></li>
                  })}
                </ol>
                {wide && <p className="max-w-[44ch] text-quiet text-pretty">You can always see what it is doing, what it has done, and what comes next. Scroll back, and it is undone.</p>}
              </div>
              <div className="relative grid content-center overflow-hidden bg-[#0e0e0d]">
                <MassingModel massing={me.avatar!} standing={Math.max(0.02, at)} hour={7 + at * 10.5} label={`${me.name}'s form, ${Math.round(at * 100)} percent built`} cells={wide ? 176 : 120} className="mx-auto w-full max-w-[min(100%,110cqh)]" />
                <LiveActivity size={wide ? "card" : "line"} agent={me} state={state} title="The kit you are looking at" step={over ? "Done" : RUN[i].now} progress={at * 100} left={`${String(Math.floor(7 + at * 10.5)).padStart(2, "0")}:${Math.floor((at * 10.5) % 1 * 2) ? "30" : "00"}`} className={cn("absolute", wide ? "end-8 bottom-24 w-80" : "start-3 top-16")} />
                {over && <Stamp kind="agent" className="absolute start-8 top-8 tp-stamp">Built</Stamp>}
              </div>
            </AgentScope>
          )
        }}
      </ScrollScene>
    </section>
  )
}
