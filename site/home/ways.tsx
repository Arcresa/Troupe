import * as React from "react"
import { ArrowRight } from "lucide-react"
import { Button, focusRing } from "@/components/troupe/button"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { cn } from "@/lib/utils"
import { DOCS } from "../content"
import { ITEMS, Lazy, PAGES, Specimen, useWide } from "../lib"
import { tight, title, useStory } from "./story"

const LIST = PAGES.filter((n) => ITEMS[n].category === "ways")
/** What each one feels like, in three words or so. */
const SAY: Record<string, string> = { "margin-companion": "Beside your text", "agent-browser": "Hands on a website", "agent-council": "Let them disagree", "live-answer": "Turn the answer", "teach-recorder": "Show it once", "filled-form": "Let it fill in", "quick-ask": "One line, anywhere", "note-wall": "Throw it all in" }
/** Eight ways of working with an agent, live. The chat is only one of many, so it is not among them. */
export function Ways() {
  const wide = useWide()
  const { me } = useStory()
  const [at, set] = React.useState("live-answer")
  return (
    <section id="in-ways" aria-labelledby="ways-h" className="border-t border-border bg-muted">
      <div className="grid gap-8 px-5 pt-16 pb-8 sm:px-10 sm:pt-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-end xl:px-14">
        <h2 id="ways-h" tabIndex={-1} className={cn(title, "max-w-[9ch] text-[clamp(2.75rem,7.6vw,7.5rem)]", tight)}>It works your way</h2>
        <p className="text-lg text-pretty text-quiet lg:pb-2">Not everything is a chat. {me.name} can write in your margin, use a website for you, or argue with others until you decide.</p>
      </div>
      <ul role="list" aria-label="Ways of working" className="grid grid-cols-2 gap-px border-y border-border bg-border md:grid-cols-4 2xl:grid-cols-8">
        {LIST.map((n) => <li key={n}><Button variant="bare" aria-pressed={n === at} onClick={() => set(n)} className={cn("grid h-full min-h-20 w-full content-between gap-3 p-4 text-start transition-colors duration-150", n === at ? "bg-primary text-primary-foreground" : "bg-background hover:bg-accent", focusRing, "focus-visible:relative focus-visible:-outline-offset-4")}><span aria-hidden className={cn("size-3 border border-current", n === at && "bg-current")} /><span className="font-heading text-lg leading-tight font-semibold text-balance">{SAY[n]}</span></Button></li>)}
      </ul>
      <Lazy height={620} className="bg-background">
        {wide ? <ScrollArea key={at} label={`${ITEMS[at].title}, live`} className="tp-arrive h-[46rem]" viewportClassName="[&>div]:grid! [&>div]:min-h-full [&_.min-h-dvh]:min-h-full"><Specimen of={DOCS[at].demos[0]} /></ScrollArea> : <div key={at} className="tp-arrive [&_.min-h-dvh]:min-h-0"><Specimen of={DOCS[at].demos[0]} /></div>}
      </Lazy>
      <div className="flex flex-wrap items-center justify-between gap-5 border-t border-border px-5 pt-6 pb-24 sm:px-10 xl:px-14"><p role="status" className="min-w-0 flex-[1_1_16rem] text-pretty"><span className="font-medium">{ITEMS[at].title}.</span> <span className="text-quiet">{ITEMS[at].description}</span></p><Button asChild variant="outline" size="lg"><a href={`#components-${at}`}>Code and props <ArrowRight aria-hidden className="rtl:rotate-180" /></a></Button></div>
    </section>
  )
}
