"use client"

import * as React from "react"
import { type Agent, AGENT_STATE_INFO, type AgentState } from "@/lib/troupe/agent"
import { resolveRecipe } from "@/lib/troupe/avatar-engine"
import { type City, type CityBox, MOST, startCity } from "@/lib/troupe/city"
import { resolveTone } from "@/lib/troupe/tones"
import { isStill } from "@/hooks/troupe/use-steps"
import { AgentAvatar } from "@/components/troupe/agent-avatar"
import { AgentScope } from "@/components/troupe/agent-scope"
import { AgentStateLabel } from "@/components/troupe/agent-state-label"
import { Button, focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface AgentCityLetter {
  /** One character of the word. */
  letter: string
  /** Whose building it is. The avatar says how it is built and in which colours. */
  agent: Agent
  /** When it turns to "working" the building comes down and goes up again. */
  state?: AgentState
  /** What the agent does right now: "Checking the stairs". */
  activity?: string
  /** The building is still an outline on the ground, and this question waits beside it. Take it away and the building rises. */
  ask?: { title: string; action: string }
}
export interface AgentCityProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The word, letter by letter, with an agent for each. Eight at most. */
  letters: AgentCityLetter[]
  /** What there is to see, for people who can't. */
  label: string
  /** The id of the agent whose card is open while nobody points at another one. */
  value?: string | null
  /** A building was pressed, or its question was answered with yes. */
  onPress?: (id: string) => void
  /** The city stands: the opening is over. */
  onReady?: () => void
  /** Pixels of the page for one dot. */
  dot?: number
  /** Pixels to keep free above and below the word: for a bar, or for words of your own. The whole word always fits in what is left. */
  inset?: { top?: number; bottom?: number }
  /** Closes the light round a point, from 0 (open) to 1 (dark). The point is given from 0 to 1, from the top left. Tie it to scrolling to leave the city behind. */
  close?: { by: number; x: number; y: number }
  /** Words that lie over the city. */
  children?: React.ReactNode
}

/**
 * A city at night, where the largest buildings spell a word and every one of them is an agent.
 * A lamp follows the pointer, windows come on where it is dark, and what one agent does runs through all the streets.
 */
export function AgentCity({ letters: given, label, value, onPress, onReady, dot = 3, inset, close, children, className, onPointerMove, onPointerLeave, ...props }: AgentCityProps) {
  const letters = given.slice(0, MOST)
  const sky = React.useRef<HTMLDivElement>(null)
  const homes = React.useRef<HTMLDivElement>(null)
  const city = React.useRef<City | null>(null)
  const [ready, setReady] = React.useState(false)
  const [plain, setPlain] = React.useState(false)
  const [over, setOver] = React.useState<string | null>(null)
  // A question hangs below its building. Its room stays when it is answered, so that nothing jumps.
  const asked = React.useRef(false)
  asked.current ||= letters.some((l) => l.ask)
  const { top = 24, bottom = asked.current ? 112 : 24 } = inset ?? {}
  const latest = React.useRef({ letters, onReady, top, bottom })
  latest.current = { letters, onReady, top, bottom }
  // Another word, or another set of agents, is another city. So is a building that turns back into a plan.
  const [round, setRound] = React.useState(0)
  const word = letters.map((l) => l.letter + (l.agent.avatar ?? l.agent.id)).join()
  React.useEffect(() => {
    const el = sky.current!
    // A canvas that has let go of the graphics card can't be used again, so every city gets a new one.
    const canvas = document.createElement("canvas")
    canvas.className = "block max-w-none [image-rendering:pixelated]"
    el.append(canvas)
    const place = (boxes: CityBox[]) => {
      const wide = el.offsetWidth
      boxes.forEach((b, i) => {
        const home = homes.current?.children[i] as HTMLElement | undefined
        // A question holds still while somebody is about to answer it.
        if (!home || (latest.current.letters[i]?.ask && home.matches(":hover"))) return
        home.style.translate = `${b.x.toFixed(1)}px ${b.y.toFixed(1)}px`
        home.style.width = `${b.w.toFixed(1)}px`
        home.style.height = `${b.h.toFixed(1)}px`
        const middle = b.x + b.w / 2
        home.dataset.edge = middle < 130 ? "left" : middle > wide - 130 ? "right" : "none"
        // Where there is no room above a building, its card opens on it.
        home.dataset.side = b.y < latest.current.top + 68 ? "on" : "over"
        home.dataset.half = middle < wide / 2 ? "left" : "right"
      })
    }
    const now = startCity(canvas, {
      letters: latest.current.letters.map((l) => { const r = resolveRecipe(l.agent.avatar ?? l.agent.id); return { letter: l.letter, manner: r.style, tone: resolveTone(r.tone), planned: !!l.ask } }),
      font: getComputedStyle(el).fontFamily, dot, inset: { top: latest.current.top, bottom: latest.current.bottom }, still: isStill, onPlace: place,
      onReady: () => (setReady(true), latest.current.onReady?.()),
    })
    city.current = now
    setReady(!now)
    setPlain(!now)
    if (!now) { canvas.remove(); return }
    const seen = new IntersectionObserver(([e]) => now.rest(!e.isIntersecting))
    seen.observe(el)
    return () => { seen.disconnect(); now.stop(); canvas.remove(); city.current = null }
  }, [word, dot, round])
  // What the agents do is told by what they are: a new state moves their building.
  const before = React.useRef<AgentCityLetter[]>(letters)
  React.useEffect(() => {
    letters.forEach((l, i) => {
      const was = before.current[i]
      if (was?.agent.id !== l.agent.id) return
      if (was.ask && !l.ask) city.current?.build(i)
      else if (!was.ask && l.ask) setRound((n) => n + 1)
      else if (l.state === "working" && was.state !== "working") city.current?.rebuild(i)
    })
    before.current = letters
  })
  React.useEffect(() => city.current?.inset({ top, bottom }), [top, bottom])
  const { by = 0, x = 0.5, y = 0.5 } = close ?? {}
  React.useEffect(() => city.current?.close(by, x, y), [by, x, y, word, dot, round])
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e)
    const r = e.currentTarget.getBoundingClientRect()
    city.current?.point({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: 1 - ((e.clientY - r.top) / r.height) * 2 })
  }
  const shown = ready && by === 0 ? (over ?? value) : null
  return (
    <div data-slot="agent-city" className={cn("dark @container relative isolate overflow-hidden bg-[#0e0e0d] text-foreground", className)} onPointerMove={move} onPointerLeave={(e) => (onPointerLeave?.(e), city.current?.point(null))} {...props}>
      {children && <div className="pointer-events-none relative z-10 h-full *:pointer-events-auto">{children}</div>}
      <div ref={sky} role="img" aria-label={label} className="absolute inset-0 overflow-hidden font-heading" />
      <div ref={homes} style={{ "--one": Math.max(4, letters.length), "--two": letters.length > 4 ? Math.ceil(letters.length / 2) : 4 } as React.CSSProperties} className={cn("absolute inset-0", plain && "flex flex-wrap content-start justify-center pt-[9cqw] @max-3xl:pt-[18cqw]")}>
        {letters.map((l, i) => {
          const state = l.ask ? "waiting" : (l.state ?? "idle")
          const press = () => { if (!l.ask) city.current?.rebuild(i); onPress?.(l.agent.id) }
          return (
            <AgentScope key={l.agent.id} agent={l.agent} state={state} asChild>
              <div className={cn("group/home", plain ? "relative text-agent-ink" : "absolute top-0 left-0")}>
                {plain && <span aria-hidden className="block font-heading text-[calc(120cqw/var(--one))] leading-[0.95] font-black @max-3xl:text-[calc(108cqw/var(--two))]">{l.letter}</span>}
                <Button variant="bare" aria-label={`${l.agent.name}, the letter ${l.letter}. ${l.ask?.title ?? l.activity ?? AGENT_STATE_INFO[state].label}`} onClick={press} onPointerEnter={() => setOver(l.agent.id)} onPointerLeave={() => setOver(null)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && setOver(l.agent.id)} onBlur={() => setOver(null)} className={cn("absolute inset-0 rounded-sm", focusRing)} />
                {shown === l.agent.id && !l.ask && (
                  <div aria-hidden className="tp-land pointer-events-none absolute bottom-full left-1/2 mb-3 flex w-max -translate-x-1/2 items-center gap-3 rounded-lg border border-agent-ink bg-background py-2 pr-4 pl-2 font-sans text-sm leading-5 whitespace-nowrap group-data-[side=on]/home:top-2 group-data-[side=on]/home:bottom-auto group-data-[side=on]/home:mb-0 group-data-[edge=left]/home:left-0 group-data-[edge=left]/home:translate-x-0 group-data-[edge=right]/home:right-0 group-data-[edge=right]/home:left-auto group-data-[edge=right]/home:translate-x-0">
                    <AgentAvatar agent={l.agent} state={state} size={44} decorative />
                    <span className="grid grid-cols-[max-content] gap-0.5"><span className="font-semibold">{l.agent.name}</span><AgentStateLabel state={state}>{l.activity ?? l.agent.role}</AgentStateLabel></span>
                    <span className="absolute top-full left-1/2 h-3 w-px bg-agent-ink group-data-[side=on]/home:hidden group-data-[edge=left]/home:left-6 group-data-[edge=right]/home:right-6 group-data-[edge=right]/home:left-auto" />
                  </div>
                )}
                {l.ask && ready && by === 0 && (
                  <div className="tp-land absolute top-full right-0 mt-6 flex w-max items-center gap-3 rounded-xl border border-agent-ink bg-background p-2 font-sans text-sm leading-5 whitespace-nowrap group-data-[half=left]/home:right-auto group-data-[half=left]/home:left-0">
                    <AgentAvatar agent={l.agent} state="waiting" size={44} decorative />
                    <span className="grid grid-cols-[max-content] gap-0.5"><span className="font-semibold">{l.ask.title}</span><AgentStateLabel state="waiting">{`${l.agent.name} needs you`}</AgentStateLabel></span>
                    <Button variant="agent" onClick={press}>{l.ask.action}</Button>
                    <span aria-hidden className="absolute right-15 bottom-full h-6 w-px bg-agent-ink group-data-[half=left]/home:right-auto group-data-[half=left]/home:left-15" />
                  </div>
                )}
              </div>
            </AgentScope>
          )
        })}
      </div>
    </div>
  )
}
