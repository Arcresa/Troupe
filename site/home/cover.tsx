import * as React from "react"
import type { Agent } from "@/lib/troupe/agent"
import { avatarLevels, resolveRecipe } from "@/lib/troupe/avatar-engine"
import { DOT_INK, type DotShape, drawDots, placeDots } from "@/lib/troupe/dot-shapes"
import { isStill } from "@/hooks/troupe/use-steps"
import { AgentCity, type AgentCityLetter } from "@/components/troupe/agent-city"
import { AgentScope } from "@/components/troupe/agent-scope"
import { Button, focusRing } from "@/components/troupe/button"
import { DotMorph } from "@/components/troupe/dot-morph"
import { ScrollScene } from "@/components/troupe/scroll-scene"
import { cn } from "@/lib/utils"
import { bruno, nadia, omar, pixel, suki, vera } from "../../stories/cast"
import { ITEMS, PAGES, useWide } from "../lib"
import { tight, title, useStory } from "./story"

/** Who is at work in each building of the opening. The last one is still a plan, until somebody says yes. */
const CAST: { letter: string; agent: Agent; doing: string }[] = [
  { letter: "T", agent: nadia, doing: "Testing shapes" },
  { letter: "R", agent: suki, doing: "Following the sun" },
  { letter: "O", agent: vera, doing: "Checking the stairs" },
  { letter: "U", agent: pixel, doing: "Drawing 14 sheets" },
  { letter: "P", agent: bruno, doing: "Counting the areas" },
  { letter: "E", agent: omar, doing: "Building the vaults" },
]
const LAST = CAST.at(-1)!.agent.id
/** Whether somebody has already built the last letter, for as long as the page is open. */
let whole = false

/** The city, and what goes on in it: one agent after the other gets to work, unless nothing may move. */
function useCity(awake: boolean, tiny: boolean) {
  const [ready, setReady] = React.useState(false)
  const [built, setBuilt] = React.useState(whole)
  const [busy, setBusy] = React.useState<string | null>(null)
  const next = React.useRef(0)
  React.useEffect(() => {
    if (!busy) return
    const t = setTimeout(() => setBusy(null), busy === LAST ? 4200 : 3600)
    return () => clearTimeout(t)
  }, [busy])
  React.useEffect(() => {
    if (!ready || !awake) return
    const t = setInterval(() => {
      if (isStill() || document.hidden) return
      setBusy(CAST[next.current++ % (built ? CAST.length : CAST.length - 1)].agent.id)
    }, 6500)
    return () => clearInterval(t)
  }, [ready, awake, built])
  const letters = CAST.map<AgentCityLetter>(({ letter, agent, doing }) => ({
    letter, agent, ...(busy === agent.id && { state: "working" as const, activity: doing }),
    ...(agent.id === LAST && !built && !tiny && { ask: { title: "Build the last letter?", action: `Build the ${letter}` } }),
  }))
  const press = (id: string) => { if (id === LAST) { whole = true; setBuilt(true) } setBusy(id) }
  return { letters, value: busy, onPress: press, onReady: () => setReady(true) }
}

const STEPS: { say: string; more: string; parts: string[] }[] = [
  { say: "It starts with a dot", more: "One square. Everything in this kit is drawn from it.", parts: ["dot-canvas", "dither"] },
  { say: "Dots in a row are a line", more: "Something to divide, to measure, to follow.", parts: ["separator", "slider", "progress"] },
  { say: "A line that closes is a surface", more: "Now there is an inside, and things can lie on it.", parts: ["card", "sheet", "dialog"] },
  { say: "One you can press is a button", more: "It gives way under your finger, and says what it does.", parts: ["button", "toggle", "hold-button"] },
  { say: "Add words, and it talks", more: "A question, an answer, and a place to write the next one.", parts: ["composer", "agent-message", "conversation"] },
  { say: "Then somebody is there", more: "An agent, with a form of its own. All it needs is a name.", parts: ["agent-avatar", "avatar-studio", "agent-scope"] },
]
const clamp = (v: number) => Math.min(1, Math.max(0, v))

/** The light over a city closes to one dot, and out of that dot comes everything else. Scrolling is the time in which it happens. */
export function Cover({ pane }: { pane: React.RefObject<HTMLDivElement | null> }) {
  const wide = useWide()
  const { me } = useStory()
  const room = React.useRef<HTMLDivElement>(null)
  const [[w, h], setSize] = React.useState<[number, number]>([0, 0])
  const [top, setTop] = React.useState(true)
  // A phone on its side has room for the city and one line. Nobody is asked anything there.
  const tiny = h > 0 && !wide && h * 4 < 480
  const city = useCity(top, tiny)
  // The city stands between the bar above and these words, whatever their height, with room for the question below it.
  const words = React.useRef<HTMLDivElement>(null)
  const [foot, setFoot] = React.useState(300)
  // On a low screen the words need less room, and the city moves up.
  const low = h > 0 && (wide ? h * 6 < 800 : h * 4 < 760)
  React.useEffect(() => {
    const el = room.current!
    const measure = () => (setFoot(words.current!.offsetHeight), setSize([Math.round(el.clientWidth / (wide ? 6 : 4)), Math.round(el.clientHeight / (wide ? 6 : 4))]))
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    watch.observe(words.current!)
    return () => watch.disconnect()
  }, [wide])
  const [cx, cy] = wide ? [Math.round(w * (w > 195 ? 0.66 : 0.7)), Math.round(h * 0.47)] : [Math.round(w / 2), Math.round(h * 0.33)]
  const blank = React.useMemo<DotShape | null>(() => (w && h ? { cells: w, levels: new Uint8Array(w * h) } : null), [w, h])
  const pictures = React.useMemo(() => {
    if (!blank) return null
    const u = wide ? h / 150 : w / 105
    const draw = (f: (c: CanvasRenderingContext2D) => void) => drawDots(w, h, f)
    const box = (c: CanvasRenderingContext2D, ink: string, x: number, y: number, wd: number, hg: number) => ((c.fillStyle = ink), c.fillRect(Math.round(cx + x * u), Math.round(cy + y * u), Math.max(1, Math.round(wd * u)), Math.max(1, Math.round(hg * u))))
    const edge = (c: CanvasRenderingContext2D, ink: string, x: number, y: number, wd: number, hg: number, t = 1.4) => (box(c, ink, x, y, wd, t), box(c, ink, x, y + hg - t, wd, t), box(c, ink, x, y, t, hg), box(c, ink, x + wd - t, y, t, hg))
    const size = Math.round(Math.min(104 * u, w * 0.9))
    return [
      draw((c) => box(c, DOT_INK.tile, -2.5, -2.5, 5, 5)),
      draw((c) => { for (let k = 0; k < 13; k++) box(c, DOT_INK.tile, -46 + k * 7.2, -2, 4, 4) }),
      draw((c) => {
        edge(c, DOT_INK.tile, -46, -30, 92, 60)
        c.fillStyle = DOT_INK.shade
        for (let y = -26; y < 26; y += 4) for (let x = -42; x < 42; x += 4) c.fillRect(Math.round(cx + x * u), Math.round(cy + y * u), Math.max(1, Math.round(1.4 * u)), Math.max(1, Math.round(1.4 * u)))
      }),
      draw((c) => {
        box(c, DOT_INK.body, -44, -13, 92, 32)
        box(c, DOT_INK.tile, -46, -16, 92, 32)
        c.globalCompositeOperation = "destination-out"
        c.font = `600 ${Math.round(17 * u)}px "Mona Sans", sans-serif`
        c.textAlign = "center"
        c.textBaseline = "middle"
        c.fillText("Press me", cx, cy + 1 * u)
      }),
      draw((c) => {
        box(c, DOT_INK.body, 6, -42, 42, 13)
        box(c, DOT_INK.tile, -48, -20, 9, 9)
        ;[62, 70, 48].forEach((n, k) => box(c, DOT_INK.tile, -34, -19 + k * 7, n, 3))
        box(c, DOT_INK.body, -34, 4, 26, 9)
        edge(c, DOT_INK.tile, -48, 24, 96, 19)
        box(c, DOT_INK.shade, -42, 32, 34, 3)
        box(c, DOT_INK.pop, 35, 29, 9, 9)
      }),
      placeDots(blank, avatarLevels(resolveRecipe(me.avatar!), { cells: size }), Math.round(cx - size / 2), Math.round(cy - size / 2)),
    ]
  }, [blank, w, h, cx, cy, wide, me.avatar])
  const last = STEPS.length
  return (
    <AgentScope agent={me} asChild>
      <section id="in-start" aria-labelledby="start-h" className="dark relative bg-[#0e0e0d] text-foreground">
        {/* The second chapter begins inside this scene, where only the dot is left. */}
        <div id="in-dot" role="group" aria-label="It starts with a dot" className="pointer-events-none absolute inset-x-0 bottom-0 outline-none" style={{ top: "17%" }} />
        <ScrollScene scroller={wide ? pane : undefined} length={5} steps={last}>
          {(p) => {
            // Each picture stands for a moment before it goes on to the next.
            const x = Math.min(last, (p * last) / 0.95)
            const i = Math.min(last - 1, Math.floor(x))
            const at = i + clamp((x - i - 0.34) / 0.6)
            const now = Math.round(at)
            const gone = clamp(at * 2.6)
            const step = STEPS[Math.max(0, now - 1)]
            return (
              <div ref={room} className="relative h-full">
                <Watch top={p < 0.01} onTop={setTop} />
                <div inert={gone > 0.5} aria-hidden={at >= 1 || undefined} style={{ visibility: at >= 1 ? "hidden" : undefined }} className="absolute inset-0">
                  <AgentCity {...city} label="A city at night, drawn in square dots. Its six largest buildings spell Troupe, one letter for each agent, and a lamp above it follows your pointer." inset={{ top: wide ? 28 : 70, bottom: foot + (tiny ? 16 : 104) }} close={{ by: at, x: w ? cx / w : 0.5, y: h ? cy / h : 0.5 }} className="h-full">
                    <div ref={words} style={{ opacity: 1 - gone, translate: `0 ${-gone * 40}px` }} className={cn("absolute inset-x-0 bottom-0 grid justify-items-center px-4 pb-24 text-center", low ? "gap-3" : "gap-5", wide && !low && "pb-28")}>
                      <h1 id="start-h" tabIndex={-1} className={cn(title, wide ? (low ? "text-[46px]" : "text-[56px]") : tiny ? "text-[24px]" : low ? "text-[32px]" : "text-[40px]", "leading-[0.98]")}>Every building here is an agent.</h1>
                      <p className={cn(tiny && "sr-only", "max-w-[580px] text-balance text-quiet", wide && "text-lg")}><span className="inline-block">Troupe is a UI kit for design tools with agents in them.</span> <span className={cn("inline-block", low && !wide && "sr-only")}>See what each one is, what it is doing, and when it needs you.</span></p>
                      <Button asChild size="lg" className="mt-2"><a href="#components">Browse {PAGES.length} components</a></Button>
                    </div>
                  </AgentCity>
                </div>
                {/* The last dot of the light is the first dot of everything else. */}
                {pictures && at > 0.62 && <DotMorph pictures={pictures} at={Math.max(0, at - 1)} loose={0.42} className="pointer-events-none absolute inset-0 [&>canvas]:h-full [&>canvas]:w-full" />}
                <div inert={now < 1} aria-live="off" style={{ opacity: now < 1 ? 0 : 1 }} className={cn("absolute inset-x-0 bottom-0 flex flex-col transition-opacity duration-200", wide ? "top-0 max-w-[34rem] justify-center p-12 pb-24 xl:max-w-[42rem] xl:p-16" : "justify-end p-6 pb-28")}>
                  <div key={now} className="tp-word grid gap-5">
                    <h2 className={cn(title, "max-w-[11ch] text-[clamp(2.4rem,5.4vw,5.5rem)] [text-shadow:0_0_14px_#0e0e0d]", tight)}>{step.say}</h2>
                    <p className={cn("max-w-[34ch] text-pretty text-[#c9c7c0]", wide && "text-lg")}>{step.more}</p>
                    <ul role="list" aria-label="Parts" className="flex flex-wrap gap-x-5 gap-y-1">{step.parts.map((n) => <li key={n}><a href={`#components-${n}`} className={cn("inline-flex min-h-8 items-center rounded-sm font-medium underline decoration-1 underline-offset-4 hover:decoration-2", focusRing)}>{ITEMS[n].title}</a></li>)}</ul>
                  </div>
                </div>
              </div>
            )
          }}
        </ScrollScene>
      </section>
    </AgentScope>
  )
}
/** Tells the page above whether the scene is still at its beginning, without drawing anything. */
function Watch({ top, onTop }: { top: boolean; onTop: (top: boolean) => void }) {
  React.useEffect(() => onTop(top), [top, onTop])
  return null
}
