import * as React from "react"
import { THEMES, themeVars } from "@/lib/troupe/theme"
import { spread } from "@/hooks/troupe/use-theme"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Button, focusRing } from "@/components/troupe/button"
import { SelectionFrame } from "@/components/troupe/selection-frame"
import { Snippet } from "@/components/troupe/snippet"
import { TideField } from "@/components/troupe/tide-field"
import { cn } from "@/lib/utils"
import { DOCS } from "../content"
import { ITEMS, PAGES, Thumb, useWide } from "../lib"
import { setLook, useLook } from "../look"
import { COMMAND, tight, title, useStory } from "./story"

const LARGE = ["blocks", "pages", "apps", "ways"]
/** From the smallest thing to a whole page. The size of a name is the size of the thing. */
const SIZES: [groups: string[], size: string][] = [
  [["actions", "forms", "layout", "theme"], "text-sm leading-[1.8] sm:text-[15px]"],
  [["overlays", "navigation", "evidence", "charts"], "text-[15px] leading-[1.75] sm:text-[17px]"],
  [["conversation", "content", "decisions", "work", "control", "code", "voice"], "text-base leading-[1.7] sm:text-xl"],
  [["identity", "studio", "art", "life"], "text-[17px] leading-[1.6] sm:text-[26px]"],
  [["blocks"], "text-[clamp(1.2rem,2.6vw,2.1rem)] leading-[1.45]"],
  [["pages", "apps", "ways"], "text-[clamp(1.4rem,3.4vw,3rem)] leading-[1.25]"],
]

export function Everything() {
  const { me } = useStory()
  const look = useLook()
  const wide = useWide()
  const [at, setAt] = React.useState<string | null>(null)
  const box = React.useRef<HTMLDivElement>(null)
  const card = React.useRef<HTMLDivElement>(null)
  const last = React.useRef<string | null>(null)
  if (at) last.current = at
  /** When the page scrolls under a resting mouse, nobody has pointed at anything. */
  const mouse = React.useRef("")
  const moved = (e: React.PointerEvent) => {
    const now = `${e.clientX},${e.clientY}`
    if (now === mouse.current) return false
    mouse.current = now
    return true
  }
  const show = (n: string, el: HTMLElement) => {
    setAt(n)
    const [b, r] = [box.current!.getBoundingClientRect(), el.getBoundingClientRect()]
    const [w, h] = [400, 270]
    const below = r.bottom + h + 40 < innerHeight
    const x = Math.min(b.width - w - 24, Math.max(24, r.left - b.left + r.width / 2 - w / 2))
    card.current?.style.setProperty("translate", `${x}px ${(below ? r.bottom - b.top + 22 : r.top - b.top - h - 22)}px`)
  }
  const shown = at ?? last.current
  return (
    <section id="in-yours" data-part="everything" aria-labelledby="all-h" className="bg-background">
      <div className="grid gap-8 px-5 pt-16 pb-12 sm:px-10 sm:pt-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:items-end xl:px-14">
        <h2 id="all-h" tabIndex={-1} className={cn(title, "max-w-[11ch] text-[clamp(2.75rem,7.6vw,7.5rem)]", tight)}>And it is all yours</h2>
        <div className="grid gap-4"><p className="flex items-center gap-4 text-lg text-pretty"><AgentAvatar agent={me} state="done" size={72} decorative className="shrink-0" /><span><span className="font-medium">{me.name}</span> is made of these {PAGES.length} parts. Give them your colours first, if you like: this page changes with every press.</span></p></div>
      </div>
      <div role="group" aria-label="Look of this page" className="grid grid-cols-2 border-t border-border sm:grid-cols-3 xl:grid-cols-6">
        {THEMES.map((t) => {
          const c = themeVars(t.settings).light
          const on = look.main === t.settings.main && look.focus === t.settings.focus
          return <Button key={t.id} variant="bare" aria-pressed={on} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); spread(() => setLook({ ...look, ...t.settings }), { x: r.left + r.width / 2, y: r.top + r.height / 2 }) }} className={cn("group/look flex min-h-28 flex-col justify-between gap-6 border-e border-b border-border p-4 text-start last:border-e-0", focusRing, "focus-visible:-outline-offset-4")} style={{ background: c.primary, color: c["primary-foreground"] }}><span className="font-heading text-xl font-semibold">{t.name}</span><span className="flex items-center gap-2 text-[13px]"><span aria-hidden className={cn("size-3 border border-current", on && "bg-current")} />{on ? "This is it now" : "Put it on"}</span></Button>
        })}
      </div>
      <div ref={box} className="relative border-t border-border px-5 py-10 sm:px-10 xl:px-14" onPointerLeave={(e) => moved(e) && setAt(null)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setAt(null)}>
        <ul role="list" aria-label="All parts, from small to large" className={cn("font-heading font-medium", at && "text-quiet")}>
          {SIZES.map(([groups, size]) => PAGES.filter((n) => groups.includes(ITEMS[n].category)).map((n) => (
            <li key={n} className={cn("inline", size)}><a href={`#components-${n}`} onPointerMove={(e) => e.pointerType === "mouse" && moved(e) && n !== at && show(n, e.currentTarget)} onFocus={(e) => show(n, e.currentTarget)} className={cn("inline-block me-[0.55em] rounded-sm transition-colors duration-150 hover:text-foreground", n === at && "text-foreground underline decoration-ring decoration-2 underline-offset-[0.18em]", focusRing)}>{ITEMS[n].title}</a>{" "}</li>
          )))}
        </ul>
        {wide && <div ref={card} aria-hidden className={cn("pointer-events-none absolute top-0 left-0 z-10 w-[400px] transition-opacity duration-150", at ? "opacity-100" : "opacity-0")}>{shown && <SelectionFrame className="bg-background shadow-float"><Thumb key={shown} name={shown} of={DOCS[shown].thumb ?? DOCS[shown].demos[0]} width={LARGE.includes(ITEMS[shown].category) ? 1080 : 640} whole={LARGE.includes(ITEMS[shown].category)} className="h-[270px]" /></SelectionFrame>}</div>}
      </div>
      {/* The way back: where it began with a city, it ends with the one agent that came out of it. */}
      <AgentScope agent={me} state="done" className="dark relative isolate grid gap-x-10 gap-y-8 overflow-hidden bg-[#0e0e0d] px-5 pt-16 pb-32 text-foreground sm:px-10 sm:pt-24 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center xl:px-14">
        <TideField shape="edges" level={0.7} speed={0.6} className="-z-10 max-lg:opacity-35" />
        <div className="grid gap-7"><p className={cn(title, "max-w-[9ch] text-[clamp(2.9rem,8.4vw,8.5rem)]", tight)}>Now it is your turn</p><p className="max-w-[38ch] text-lg text-pretty text-[#c9c7c0]">One command puts everything in your project, and from then on the code belongs to you.</p><Snippet command={COMMAND} label="Install command, at the end" className="max-w-md" /><p className="flex flex-wrap gap-3"><Button asChild size="lg"><a href="#install">How to install</a></Button><Button asChild size="lg" variant="outline"><a href="#home">Back to the first dot</a></Button></p></div>
        <AgentAvatar agent={me} state="done" size={460} frame="none" interactive className="mx-auto block h-auto! w-full! max-w-[28rem]" />
      </AgentScope>
    </section>
  )
}
