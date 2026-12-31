import * as React from "react"
import { Search as SearchIcon } from "lucide-react"
import { InputGroup, InputGroupInput, InputGroupText } from "@/components/troupe/input-group"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { Segmented } from "@/components/troupe/segmented"
import { cn } from "@/lib/utils"
import { DOCS } from "../content"
import { previewsOf } from "../previews"
import { CATEGORIES, h1, ITEMS, PAGES, PARTS, Thumb, useWide } from "../lib"

/* ------------------------------------------------------------------ wall --- */

const card = "group relative grid min-h-0 min-w-0 grid-rows-[minmax(0,1fr)_auto] bg-background shadow-[0_0_0_1px_var(--border)] has-[a:focus-visible]:z-1 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ring tp-aim hover:z-1"
function Card({ name }: { name: string }) {
  return (
    <li className={card}>
      <Thumb name={name} of={DOCS[name].thumb ?? DOCS[name].demos[0]} width={/^(blocks|apps|pages|ways)$/.test(ITEMS[name].category) ? 980 : 640} whole={/^(blocks|apps|pages|ways)$/.test(ITEMS[name].category)} className="min-h-48" />
      <div className="flex items-baseline justify-between gap-3 border-t border-border px-4 py-2.5 transition-colors duration-100 group-hover:bg-primary group-hover:text-primary-foreground">
        <h3 className="min-w-0 truncate text-sm font-medium"><a href={`#components-${name}`} className="outline-none after:absolute after:inset-0">{ITEMS[name].title}</a></h3>
        <span className="shrink-0 text-[13px] text-quiet group-hover:text-inherit" aria-label={`${previewsOf(name).length} previews`}>{previewsOf(name).length}</span>
      </div>
    </li>
  )
}

/** Every part, group by group, down one wall. The row of groups stays at the top. */
export function Components() {
  const wide = useWide()
  const pane = React.useRef<HTMLDivElement>(null)
  const [q, setQ] = React.useState("")
  const [at, setAt] = React.useState(CATEGORIES[0][0])
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = PAGES.filter((n) => words.every((w) => `${n} ${ITEMS[n].title} ${ITEMS[n].description} ${PARTS[n].map((p) => p.name).join(" ")}`.toLowerCase().includes(w)))
  const groups = CATEGORIES.map(([id, title, about]) => ({ id, title, about, list: shown.filter((n) => ITEMS[n].category === id) })).filter((g) => g.list.length)
  React.useEffect(() => {
    const el = pane.current
    if (!wide || !el) return
    const look = () => setAt([...el.querySelectorAll<HTMLElement>("[data-group]")].filter((s) => s.getBoundingClientRect().top <= el.getBoundingClientRect().top + 200).at(-1)?.dataset.group ?? CATEGORIES[0][0])
    el.addEventListener("scroll", look, { passive: true })
    return () => el.removeEventListener("scroll", look)
  }, [wide])
  // The chosen group's name is brought into sight in its row.
  const row = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const b = row.current?.querySelector<HTMLElement>("[data-state=on]")
    if (b && row.current) row.current.scrollTo({ left: b.offsetLeft - 80, behavior: "smooth" })
  }, [at])
  const jump = (id: string) => (setAt(id), document.getElementById(`cat-${id}`)?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }))
  const body = (
    <div className={wide ? "pb-16" : "grid gap-8 px-4 pt-10 pb-32 sm:px-6"}>
      <div className={cn("flex flex-wrap items-end justify-between gap-x-10 gap-y-5", wide && "px-8 pt-10 pb-7")}>
        <div className="grid gap-3"><h1 tabIndex={-1} className={h1}>Components</h1><p className="max-w-[52ch] text-quiet">{PAGES.length} parts, from a badge to a whole workspace. The number beside a name says how many previews it has.</p></div>
        <InputGroup className="w-full sm:w-72"><InputGroupText aria-hidden><SearchIcon /></InputGroupText><InputGroupInput type="search" aria-label="Filter components" placeholder="Filter components" value={q} onChange={(e) => (setQ(e.target.value), pane.current?.scrollTo({ top: 0 }))} /></InputGroup>
      </div>
      <p role="status" className="sr-only">{words.length ? `${shown.length} components found` : ""}</p>
      {wide && groups.length > 1 && <div ref={row} className="sticky top-0 z-10 overflow-x-auto border-y border-border bg-background px-7 py-2 [scrollbar-width:none]"><Segmented label="Go to a group" value={at} onValueChange={jump} options={groups.map((g) => ({ value: g.id, label: g.title }))} className="max-w-none flex-nowrap bg-transparent p-0 [&>button]:shrink-0 [&>span]:bg-secondary [&>span]:shadow-none" /></div>}
      {!shown.length && <p className={cn(wide && "px-8 py-10")}>Nothing matches “{q}”. Try a shorter word, such as “tool” or “voice”.</p>}
      {groups.map((g) => (
        <section key={g.id} id={`cat-${g.id}`} data-group={g.id} aria-labelledby={`cat-${g.id}-h`} className={wide ? "scroll-mt-14" : "grid gap-3"}>
          <div className={cn("flex flex-wrap items-baseline gap-x-4", wide && "px-8 pt-9 pb-4")}><h2 id={`cat-${g.id}-h`} className="font-heading text-2xl font-semibold">{g.title}</h2><p className="text-sm text-quiet">{g.about}</p></div>
          <ul role="list" className={cn("grid gap-px", wide ? "auto-rows-[15.5rem] grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] border-y border-border bg-[radial-gradient(var(--input)_1px,transparent_1.2px)] [background-size:24px_24px]" : "sm:grid-cols-2")}>{g.list.map((n) => <Card key={n} name={n} />)}</ul>
        </section>
      ))}
    </div>
  )
  return wide ? <ScrollArea label="All components" hints={false} viewportRef={pane} className="h-full bg-background">{body}</ScrollArea> : body
}
