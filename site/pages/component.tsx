import * as React from "react"
import { ChevronLeft, ChevronRight, Minimize } from "lucide-react"
import { Button } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { TableOfContents } from "@/components/troupe/table-of-contents"
import { cn } from "@/lib/utils"
import { DOCS } from "../content"
import { CATEGORIES, h1, ITEMS, link, PAGES, Specimen, Thumb, useRoomy, useWide } from "../lib"
import { Install } from "../play/code"
import { partsOf, propsOf, Reference } from "../play/inspector"
import { EXPORTS } from "../play/print"
import { Play, PlayContext, watched } from "../play/tuned"
import { Preview } from "../preview"
import { previewsOf } from "../previews"

/** Whole screens. They get all the width there is. */
export const SCREENS = ["ways", "apps", "pages", "blocks"]

function Part({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return <section id={id} aria-labelledby={`${id}-h`} className="grid min-w-0 scroll-mt-6 grid-cols-[minmax(0,1fr)] content-start gap-4 outline-none"><h2 id={`${id}-h`} className="font-heading text-2xl font-semibold">{title}</h2>{children}</section>
}
const Points = ({ of }: { of: string[] }) => <ul className="grid list-[square] gap-2 ps-4 text-sm marker:text-input">{of.map((t) => <li key={t} className="max-w-[72ch]">{t}</li>)}</ul>
const Links = ({ title, of }: { title: string; of: string[] }) => <div className="grid content-start gap-1.5 text-sm"><h3 className="font-medium">{title}</h3><p className="flex flex-wrap gap-x-4 gap-y-1.5">{of.map((n) => <a key={n} href={`#components-${n}`} className={link}>{ITEMS[n].title}</a>)}</p></div>

/** From here on this part is drawn in a way that lets its props be changed. */
export const watch = (name: string) => {
  watched.clear()
  for (const part of partsOf(name)) if (EXPORTS[name]?.[part]) watched.set(EXPORTS[name][part], part)
}

/** One long page for one part: every example with its code, then how to get it, its props, and what is good to know. */
export function ComponentPage({ name }: { name: string }) {
  const wide = useWide()
  const roomy = useRoomy()
  const pane = React.useRef<HTMLDivElement>(null)
  React.useMemo(() => watch(name), [name])
  // On a phone everything is shown as on a phone already.
  const looks = React.useMemo(() => previewsOf(name).map((l, n) => ({ ...l, n })).filter((l) => wide || !l.device), [name, wide])
  const item = ITEMS[name]
  const doc = DOCS[name]
  const screens = SCREENS.includes(item.category)
  const siblings = PAGES.filter((n) => ITEMS[n].category === item.category)
  const i = PAGES.indexOf(name)
  const [before, after] = [PAGES[(i - 1 + PAGES.length) % PAGES.length], PAGES[(i + 1) % PAGES.length]]
  const usedBy = PAGES.filter((n) => ITEMS[n].uses.includes(name))
  const uses = item.uses.filter((n) => DOCS[n])
  const props = partsOf(name).reduce((n, p) => n + propsOf(name, p).length, 0)
  const kind = CATEGORIES.find(([id]) => id === item.category)![1]
  const parts: [id: string, title: string, children: React.ReactNode][] = [
    ["install", "Install and use", <Install key="i" name={name} code={doc.code} />],
    ["props", "Props", <Reference key={name} name={name} />],
    ["access", "Accessibility", <Points key="a" of={doc.access} />],
    ...(doc.motion ? [["motion", "Motion", <Points key="m" of={doc.motion} />] as [string, string, React.ReactNode]] : []),
    ...(uses.length || usedBy.length ? [["related", "Goes with", <div key="r" className="grid gap-5 sm:grid-cols-2">{uses.length > 0 && <Links title="Built from" of={uses} />}{usedBy.length > 0 && <Links title="Used in" of={usedBy} />}</div>] as [string, string, React.ReactNode]] : []),
  ]
  const more = screens ? [...siblings.slice(siblings.indexOf(name) + 1), ...siblings.slice(0, siblings.indexOf(name))].slice(0, 3) : []
  const rail = roomy && !screens
  const body = (
    <article className={cn("mx-auto grid grid-cols-[minmax(0,1fr)]", wide ? cn("px-8 pt-8 pb-24", rail ? "max-w-[84rem] grid-cols-[minmax(0,1fr)_12.5rem] gap-12" : screens ? "max-w-[96rem]" : "max-w-5xl") : "px-4 pt-6 pb-32 sm:px-6")}>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-14">
        <header className="grid grid-cols-[minmax(0,1fr)] gap-3">
          <div className="flex items-center justify-between gap-3 text-sm text-quiet">
            <a href={screens ? `#${item.category}` : "#components"} className={cn(link, "font-normal")}>{kind}</a>
            <span className="flex">
              <IconButton side="bottom" label={`Before: ${ITEMS[before].title}`} onClick={() => (location.hash = `components-${before}`)}><ChevronLeft className="rtl:rotate-180" /></IconButton>
              <IconButton side="bottom" label={`Next: ${ITEMS[after].title}`} onClick={() => (location.hash = `components-${after}`)}><ChevronRight className="rtl:rotate-180" /></IconButton>
            </span>
          </div>
          <h1 tabIndex={-1} className={cn(h1, "sm:text-[44px]")}>{item.title}</h1>
          <p className="max-w-[60ch] text-lg text-pretty text-quiet">{item.description}</p>
          <p className="text-sm text-quiet">{looks.length} {looks.length === 1 ? "preview" : "previews"}{props > 0 && `, ${props} ${props === 1 ? "prop" : "props"}`}{uses.length > 0 && `, built from ${uses.length} other ${uses.length === 1 ? "part" : "parts"}`}.</p>
        </header>
        <div className={cn("-mt-4 grid grid-cols-[minmax(0,1fr)]", screens ? "gap-16" : "gap-12")}>{looks.map((l) => <Preview key={l.id} name={name} look={l} at={l.n} />)}</div>
        {parts.map(([id, title, children]) => <Part key={id} id={id} title={title}>{children}</Part>)}
        {more.length > 0 && <Part id="more" title={`More ${kind.toLowerCase()}`}><ul role="list" className="grid gap-5 sm:grid-cols-3">{more.map((n) => <ScreenCard key={n} name={n} small />)}</ul></Part>}
      </div>
      {rail && <TableOfContents key={name} scroller={pane} items={[...looks.map((l) => ({ id: l.id, label: l.title })), ...parts.map(([id, title]) => ({ id, label: title }))]} className="sticky top-8 max-h-[calc(100dvh-4rem)] self-start overflow-y-auto" />}
    </article>
  )
  return wide ? <ScrollArea label={item.title} hints={false} viewportRef={pane} className="h-full bg-background">{body}</ScrollArea> : body
}

/** A whole screen as a picture that can be pressed. */
export function ScreenCard({ name, small }: { name: string; small?: boolean }) {
  const count = previewsOf(name).length
  const Title = small ? "h3" : "h2"
  return (
    <li className="group relative grid min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr] gap-3">
      <Thumb name={name} of={DOCS[name].demos[0]} width={1180} whole className="aspect-[16/10] w-full [&_.h-dvh]:h-[46.2rem]! border border-border bg-background outline-offset-4 transition-[border-color] duration-100 group-hover:border-foreground group-has-[a:focus-visible]:outline-2 group-has-[a:focus-visible]:outline-ring" />
      <div className="grid content-start gap-0.5">
        <div className="flex items-baseline justify-between gap-4">
          <Title className={cn("min-w-0 truncate font-heading font-semibold", small ? "text-lg" : "text-xl")}><a href={`#components-${name}`} className="outline-none after:absolute after:inset-0">{ITEMS[name].title}</a></Title>
          {!small && <span className="shrink-0 text-sm text-quiet">{count} {count === 1 ? "preview" : "previews"}</span>}
        </div>
        <p className="text-sm text-pretty text-quiet">{ITEMS[name].description}</p>
      </div>
    </li>
  )
}

/** One screen with the whole window to itself, and a small button that leads back. */
export function FullScreen({ name }: { name: string }) {
  const at = Number(location.hash.split("/")[1] ?? 0)
  React.useMemo(() => watch(name), [name])
  const look = previewsOf(name)[at] ?? previewsOf(name)[0]
  const play = React.useMemo(() => new Play(look.twists[0].twist), [look])
  return (
    <div className="grid min-h-dvh grid-cols-[minmax(0,1fr)] bg-background">
      <h1 tabIndex={-1} className="sr-only">{ITEMS[name].title}, {look.title}</h1>
      <PlayContext value={play}><Specimen of={look.of} /></PlayContext>
      <Button asChild size="sm" className="fixed end-4 bottom-4 z-40"><a href={`#components-${name}`}><Minimize />Leave full screen</a></Button>
    </div>
  )
}
