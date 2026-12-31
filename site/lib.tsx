import * as React from "react"
import { cn } from "@/lib/utils"
import { focusRing } from "@/components/troupe/button"
import { PortalScope } from "@/components/troupe/portal-scope"
import { Item, ItemList } from "@/components/troupe/item"
import { ScrollArea } from "@/components/troupe/scroll-area"
import api from "./api.json"
import * as identity from "../stories/identity.stories"
import * as conversation from "../stories/conversation.stories"
import * as decisions from "../stories/decisions.stories"
import * as work from "../stories/work.stories"
import * as evidence from "../stories/evidence.stories"
import * as control from "../stories/control.stories"
import * as voice from "../stories/voice.stories"
import * as blocks from "../stories/blocks.stories"
import * as agents from "../stories/agents.stories"
import * as studio from "../stories/studio.stories"
import * as ai from "../stories/ai.stories"
import * as more from "../stories/more.stories"
import * as parts from "../stories/parts.stories"
import * as single from "../stories/single.stories"
import * as primitives from "../stories/primitives.stories"
import * as art from "../stories/art.stories"
import * as extra from "../stories/extra.stories"
import * as fresh from "../stories/fresh.stories"
import * as content from "../stories/content.stories"
import * as tide from "../stories/tide.stories"
import * as uses from "../stories/uses.stories"
import * as usesAgents from "../stories/uses-agents.stories"
import * as apps from "../stories/apps.stories"
import * as ways from "../stories/ways.stories"
import * as moments from "../stories/moments.stories"
import * as life from "../stories/life.stories"
import * as pages from "../stories/pages.stories"
import { Pinned } from "../stories/shown"
import { BASES } from "./play/bases"
import { Host } from "./play/tuned"

/* ------------------------------------------------------------- catalogue --- */

export interface PropDoc { name: string; type: string; /** Everything that can be chosen, when that is a short list. */ options?: (string | number)[]; required: boolean; default?: string; description: string }
export interface PartDoc { name: string; description: string; props: PropDoc[] }
export interface Item { title: string; description: string; category: string; npm: string[]; uses: string[] }
export const PARTS = api.components as Record<string, PartDoc[]>
export const ITEMS = api.items as unknown as Record<string, Item>

export const CATEGORIES: [id: string, title: string, about: string][] = [
  ["identity", "Identity", "Who an agent is, and what it is doing."],
  ["studio", "Studio", "Models, options and drawings, for design tools."],
  ["art", "Illustrations and artworks", "Pictures, patterns and drawing tools, all in the same dots."],
  ["conversation", "Conversation", "Talking, streaming and sending."],
  ["content", "Inside a reply", "Diagrams, formulas, sheets, pictures and files, in the middle of a conversation."],
  ["decisions", "Decisions", "Moments when an agent needs a person."],
  ["work", "Work", "What is happening, step by step."],
  ["evidence", "Evidence", "Proof of what was done."],
  ["code", "Code", "What a coding agent writes, runs and changes."],
  ["control", "Control", "How far an agent may go."],
  ["voice", "Voice", "Talking out loud."],
  ["life", "People and work", "A studio where people and agents work together."],
  ["ways", "Agent experiences", "Ways of working with an agent that are not a chat."],
  ["apps", "Applications", "Whole applications for running agents, ready to fill with data."],
  ["pages", "Pages", "Full pages, ready to fill with data."],
  ["blocks", "Blocks", "Whole screens, ready to fill with data."],
  ["charts", "Charts", "Numbers, told apart by their dots."],
  ["actions", "Actions", "Things to press."],
  ["forms", "Forms", "Things to fill in and choose."],
  ["overlays", "Overlays", "Things that open over the page."],
  ["navigation", "Navigation", "Ways through a product."],
  ["layout", "Layout", "Surfaces, lists and small parts."],
  ["theme", "Theme and motion", "The look, and how it moves."],
]
/** Everything with a page of its own, in reading order. */
export const PAGES = CATEGORIES.flatMap(([id]) => Object.keys(ITEMS).filter((n) => PARTS[n] && ITEMS[n].category === id))

/* --------------------------------------------------------------- stories --- */

type StoryModule = Record<string, unknown> & { default: { component?: unknown; args?: object; decorators?: unknown } }
interface StoryLike { name?: string; args?: object; render?: React.ComponentType }
const play = { default: {}, ...Object.fromEntries(Object.entries(BASES).map(([n, render]) => [n, { name: "On its own", render }])) }
const MODULES = { play, apps, ways, moments, uses, "uses-agents": usesAgents, art, extra, fresh, content, tide, life, pages, identity, conversation, decisions, work, evidence, control, voice, blocks, primitives, parts, single, more, ai, studio, agents } as unknown as Record<string, StoryModule>

export function storyTitle(ref: string) {
  const [group, key] = ref.split("/")
  const s = MODULES[group][key] as StoryLike
  return s.name ?? key.replace(/([a-z])([A-Z])/g, (_, a: string, b: string) => `${a} ${b.toLowerCase()}`)
}
/** Runs a Storybook story outside Storybook, so the site and the stories can't drift apart. */
export function Specimen({ of }: { of: string }) {
  const [group, key] = of.split("/")
  const module = MODULES[group]
  const story = module[key] as StoryLike
  const Component = module.default.component as React.ComponentType<object> | undefined
  const Story = React.useCallback(() => <Host draw={() => (story.render ? (story.render as () => React.ReactNode)() : Component ? <Component {...module.default.args} {...story.args} /> : null)} />, [story, Component, module])
  const [decorate] = (module.default.decorators as ((s: React.ComponentType) => React.ReactNode)[] | undefined) ?? []
  return <>{decorate ? decorate(Story) : <Story />}</>
}

/** Mounts its children when they come near the screen. */
export function Lazy({ children, className, height }: { children: React.ReactNode; className?: string; height: number }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [near, setNear] = React.useState(false)
  React.useEffect(() => {
    const io = new IntersectionObserver((all) => all.some((e) => e.isIntersecting) && (setNear(true), io.disconnect()), { rootMargin: "300px" })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} className={className} style={near ? undefined : { minHeight: height }}>{near && children}</div>
}

/* ---------------------------------------------------------------- pieces --- */

export const h1 = "font-heading text-[44px] leading-[0.98] font-medium text-balance outline-none sm:text-[56px]"
export const h2 = "font-heading text-2xl leading-[1.12] font-semibold text-balance sm:text-[30px]"
export const link = cn("rounded-sm font-medium underline decoration-1 underline-offset-4 hover:decoration-2", focusRing)

export const go = (page: string) => {
  location.hash = page
}
const query = "(min-width: 900px) and (min-height: 540px)"
const watch = (f: () => void) => {
  const m = matchMedia(query)
  m.addEventListener("change", f)
  return () => m.removeEventListener("change", f)
}
/** Room for a surface that fills the screen. Without it, everything stands in one column, as on any page. */
export const useWide = () => React.useSyncExternalStore(watch, () => matchMedia(query).matches)

const large = "(min-width: 1240px) and (min-height: 540px)"
const watchLarge = (f: () => void) => {
  const m = matchMedia(large)
  m.addEventListener("change", f)
  return () => m.removeEventListener("change", f)
}
/** Room for two things beside the menu. */
export const useRoomy = () => React.useSyncExternalStore(watchLarge, () => matchMedia(large).matches)

/* ---------------------------------------------------------------- sheets --- */

/** Sheets pinned under each other, with their list always beside them. The one being read is marked. */
export function Sheets({ title, intro, children }: { title: string; intro: React.ReactNode; children: React.ReactNode }) {
  const wide = useWide()
  const pane = React.useRef<HTMLDivElement>(null)
  const [names, setNames] = React.useState<[id: string, name: string][]>([])
  const [at, setAt] = React.useState("")
  React.useEffect(() => {
    const el = pane.current
    if (!wide || !el) return
    const sheets = [...el.querySelectorAll<HTMLElement>("[data-sheet]")]
    setNames(sheets.map((s) => [s.id, s.dataset.sheet!]))
    const look = () => {
      const top = el.getBoundingClientRect().top + el.clientHeight * 0.35
      const last = el.scrollTop + el.clientHeight >= el.scrollHeight - 4
      setAt((last ? sheets.at(-1) : sheets.filter((s) => s.getBoundingClientRect().top <= top).at(-1) ?? sheets[0])?.id ?? "")
    }
    look()
    el.addEventListener("scroll", look, { passive: true })
    return () => el.removeEventListener("scroll", look)
  }, [wide])
  const head = <header className="grid content-start gap-4"><h1 tabIndex={-1} className={cn(h1, wide && "sm:text-[44px]")}>{title}</h1><div className="max-w-[46ch] text-quiet text-pretty">{intro}</div></header>
  if (!wide) return <div className="grid grid-cols-[minmax(0,1fr)] gap-10 px-4 pt-10 pb-32 sm:px-6">{head}{children}</div>
  const jump = (id: string) => {
    const s = document.getElementById(id)
    s?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })
    s?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true })
  }
  return (
    <ScrollArea label={title} hints={false} viewportRef={pane} className="h-full bg-muted">
      <div className="mx-auto grid max-w-[84rem] grid-cols-[15rem_minmax(0,1fr)] gap-8 p-8 xl:grid-cols-[18rem_minmax(0,1fr)]">
        <div className="sticky top-8 grid content-start gap-7 self-start">
          {head}
          {names.length > 1 && <nav aria-label="On this page"><ItemList label="Sheets">{names.map(([id, name]) => <Item key={id} title={name} current={id === at} onSelect={() => jump(id)} className={cn("rounded-none border-s-2 px-3 py-1.5", id === at ? "border-foreground bg-transparent" : "border-border text-quiet hover:text-foreground")} />)}</ItemList></nav>}
        </div>
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-6">{children}</div>
      </div>
    </ScrollArea>
  )
}
export function Sheet({ title, text, children, dark, plain }: { title: string; text?: React.ReactNode; children?: React.ReactNode; dark?: boolean; /** The title is there for screen readers only. */ plain?: boolean }) {
  const wide = useWide()
  const id = `s-${title.toLowerCase().replace(/[^a-z]+/g, "-")}`
  return (
    <section id={id} data-sheet={title} aria-labelledby={`${id}-h`} className={cn("grid min-w-0 scroll-mt-8 grid-cols-[minmax(0,1fr)] gap-6", dark && "dark", wide ? "border border-border bg-background p-8 text-foreground" : dark ? "-mx-4 bg-background px-4 py-8 text-foreground sm:-mx-6 sm:px-6" : "border-t border-border pt-8")}>
      <div className={cn("grid gap-2", plain && "sr-only")}><h2 id={`${id}-h`} tabIndex={-1} className={cn(h2, "outline-none")}>{title}</h2>{text && <div className="max-w-[60ch] text-quiet text-pretty">{text}</div>}</div>
      {children}
    </section>
  )
}

/* ---------------------------------------------------------------- pictures --- */

/** A picture of a component at work: found, measured, and scaled so that it fills its frame. Visible, but not something to tab into. */
export function Thumb({ name, of, className, width = 640, whole }: { name: string; of: string; className?: string; width?: number; /** Fits the width and shows the top, as for a whole screen. */ whole?: boolean }) {
  const box = React.useRef<HTMLDivElement>(null)
  const inner = React.useRef<HTMLDivElement>(null)
  const [near, setNear] = React.useState(false)
  const [fit, setFit] = React.useState<React.CSSProperties>({ opacity: 0 })
  React.useEffect(() => {
    const io = new IntersectionObserver((all) => all.some((e) => e.isIntersecting) && (setNear(true), io.disconnect()), { rootMargin: "400px" })
    io.observe(box.current!)
    return () => io.disconnect()
  }, [])
  React.useEffect(() => {
    if (!near) return
    const measure = () => {
      const [el, frame] = [inner.current, box.current]
      if (!el || !frame) return
      if (whole) return setFit({ transform: `scale(${frame.clientWidth / width})` })
      const from = el.getBoundingClientRect()
      const now = from.width / width
      const all = { l: Infinity, t: Infinity, r: 0, b: 0 }
      for (const n of el.querySelectorAll("*")) {
        if (n.childElementCount && !n.matches("button, canvas, svg, [data-slot]") && ![...n.childNodes].some((c) => c.nodeType === 3 && c.nodeValue?.trim())) continue
        if (n.matches("svg *, .sr-only, .sr-only *, input[aria-hidden], select[aria-hidden]") || getComputedStyle(n).position === "fixed") continue
        let r: { left: number; top: number; right: number; bottom: number; width: number; height: number } = n.getBoundingClientRect()
        // What a scrolling part hides does not count.
        const clip = n.parentElement?.closest("[role=log], [role=region], [data-radix-scroll-area-viewport]")
        if (clip && el.contains(clip)) {
          const c = clip.getBoundingClientRect()
          const [left, top, right, bottom] = [Math.max(r.left, c.left), Math.max(r.top, c.top), Math.min(r.right, c.right), Math.min(r.bottom, c.bottom)]
          r = { left, top, right, bottom, width: Math.max(0, right - left), height: Math.max(0, bottom - top) }
        }
        if (!r.width || !r.height || r.left > from.left + from.width * 1.6) continue
        all.l = Math.min(all.l, r.left); all.t = Math.min(all.t, r.top); all.r = Math.max(all.r, r.right); all.b = Math.max(all.b, r.bottom)
      }
      if (all.l === Infinity) return
      const [w, h] = [(all.r - all.l) / now, (all.b - all.t) / now]
      const [fw, fh] = [frame.clientWidth, frame.clientHeight]
      const z = Math.min(1.1, Math.max(0.42, Math.min((fw - 28) / w, (fh - 28) / h)))
      const [x, y] = [(all.l - from.left) / now, (all.t - from.top) / now]
      setFit({ transform: `translate(${w * z > fw - 20 ? 14 - x * z : (fw - w * z) / 2 - x * z}px, ${h * z > fh - 20 ? 14 - y * z : (fh - h * z) / 2 - y * z}px) scale(${z})` })
    }
    const t = [60, 500].map((ms) => setTimeout(measure, ms))
    const size = new ResizeObserver(measure)
    size.observe(box.current!)
    return () => (t.forEach(clearTimeout), size.disconnect())
  }, [near, width, whole])
  return (
    <div ref={box} inert aria-hidden data-thumb={name} className={cn("relative overflow-hidden [contain:strict]", className)}>
      {near && <Pinned value><div ref={inner} className="absolute top-0 left-0 origin-top-left transition-opacity duration-200 [&_.h-dvh]:h-[36rem]" style={{ width, ...fit }}>{/* Whatever opens in a picture stays in the picture. */}<PortalScope><Specimen of={of} /></PortalScope></div></Pinned>}
    </div>
  )
}

/** Saves a file. */
export async function saveFile(filename: string, data: Blob) {
  const url = URL.createObjectURL(data)
  Object.assign(document.createElement("a"), { href: url, download: filename }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
