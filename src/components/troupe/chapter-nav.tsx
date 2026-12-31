"use client"

import * as React from "react"
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react"
import { isStill } from "@/hooks/troupe/use-steps"
import { Button, focusRing } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/troupe/popover"
import { cn } from "@/lib/utils"

export interface ChapterNavProps extends Omit<React.ComponentProps<"nav">, "children"> {
  /** Names it for screen readers. */
  label?: string
  /** The id of each chapter on the page, and its name. */
  chapters: { id: string; title: string }[]
  /** The element that scrolls. The page itself when left out. */
  scroller?: React.RefObject<HTMLElement | null>
  /** Called when another chapter is reached, for the address or for counting. */
  onChapterChange?: (id: string) => void
  /** Makes the address of a chapter, so that it can be opened in a new tab. */
  href?: (id: string) => string
}
/** The way through a long page: where people are, how much is left, and a press to any chapter. */
export function ChapterNav({ label = "Chapters", chapters, scroller, onChapterChange, href = (id) => `#${id}`, className, ...props }: ChapterNavProps) {
  const [[at, part], setAt] = React.useState<[number, number]>([0, 0])
  const [open, setOpen] = React.useState(false)
  const tell = React.useRef(onChapterChange)
  tell.current = onChapterChange
  const ids = chapters.map((c) => c.id).join(" ")
  React.useEffect(() => {
    const box = scroller?.current
    let frame = 0
    const look = () => {
      frame = 0
      const [top, high] = box ? [box.getBoundingClientRect().top, box.clientHeight] : [0, innerHeight]
      const list = ids.split(" ").map((id) => document.getElementById(id)?.getBoundingClientRect())
      // A chapter begins when it fills the upper half of the screen.
      const line = top + high * 0.5
      const n = Math.max(0, list.map((r) => !!r && r.top <= line).lastIndexOf(true))
      const r = list[n]
      // It ends where the next one begins, so chapters may also lie inside one another.
      const end = list[n + 1]?.top ?? (r ? r.bottom - high * 0.5 : 0)
      setAt([n, r ? Math.min(1, Math.max(0, (line - r.top) / Math.max(1, end - r.top))) : 0])
    }
    const ask = () => void (frame ||= requestAnimationFrame(look))
    look()
    const from = box ?? window
    from.addEventListener("scroll", ask, { passive: true })
    window.addEventListener("resize", ask)
    return () => (from.removeEventListener("scroll", ask), window.removeEventListener("resize", ask), cancelAnimationFrame(frame))
  }, [ids, scroller])
  const before = React.useRef(at)
  React.useEffect(() => {
    if (before.current !== at) tell.current?.(chapters[at].id)
    before.current = at
  }, [at, chapters])
  const go = (e: React.MouseEvent | null, id: string) => {
    const el = document.getElementById(id)
    if (!el || e?.metaKey || e?.ctrlKey) return
    e?.preventDefault()
    setOpen(false)
    // A short way is shown. A long one would only be a blur.
    const far = Math.abs(el.getBoundingClientRect().top) > innerHeight * 2.2
    el.scrollIntoView({ behavior: far || isStill() ? "instant" : "smooth", block: "start" })
    // The next Tab goes on from there, and screen readers read from there.
    const first = el.querySelector<HTMLElement>("h1[tabindex], h2[tabindex]") ?? el
    if (!first.hasAttribute("tabindex")) first.tabIndex = -1
    setTimeout(() => first.focus({ preventScroll: true }), 0)
  }
  return (
    <nav aria-label={label} data-slot="chapter-nav" className={cn("@container min-w-0 text-sm", className)} {...props}>
      <div className="flex min-h-12 w-full items-center gap-1 border border-border bg-background p-1 text-foreground shadow-float">
        <IconButton label={at ? `Back to ${chapters[at - 1].title}` : "This is the beginning"} aria-disabled={!at || undefined} onClick={() => at && go(null, chapters[at - 1].id)}><ArrowUp /></IconButton>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button variant="ghost" aria-label={`Chapter ${at + 1} of ${chapters.length}, ${chapters[at].title}. All chapters`} className="min-w-0 flex-1 justify-between gap-3 px-3 @xl:w-56 @xl:flex-none">
              <span className="truncate" key={at}><span className="tp-roll">{chapters[at].title}</span></span><ChevronsUpDown className="text-quiet" />
            </Button>
          </PopoverTrigger>
          <PopoverContent aria-label="All chapters" align="center" className="w-72 p-1.5">
            <ol className="grid">
              {chapters.map((c, i) => <li key={c.id}><PopoverClose asChild><a href={href(c.id)} aria-current={i === at ? "location" : undefined} onClick={(e) => go(e, c.id)} className={cn("flex min-h-10 items-center gap-3 rounded-md px-3 hover:bg-accent", focusRing, i === at && "bg-secondary font-medium")}><span className="w-5 text-quiet tabular-nums">{i + 1}</span>{c.title}</a></PopoverClose></li>)}
            </ol>
          </PopoverContent>
        </Popover>
        <ol className="hidden min-w-0 flex-1 px-2 @xl:flex">
          {chapters.map((c, i) => (
            <li key={c.id} className="min-w-6 flex-1">
              <a href={href(c.id)} aria-label={c.title} aria-current={i === at ? "location" : undefined} title={c.title} onClick={(e) => go(e, c.id)} className={cn("group/chapter flex h-10 items-center rounded-sm px-0.5", focusRing)}>
                <span className="relative h-1 w-full overflow-hidden bg-border transition-[height] duration-150 group-hover/chapter:h-2.5 motion-reduce:transition-none"><span className="absolute inset-0 origin-left bg-foreground rtl:origin-right forced-colors:bg-[Highlight]" style={{ transform: `scaleX(${i < at ? 1 : i > at ? 0 : part})` }} /></span>
              </a>
            </li>
          ))}
        </ol>
        <IconButton label={at < chapters.length - 1 ? `On to ${chapters[at + 1].title}` : "This is the end"} aria-disabled={at === chapters.length - 1 || undefined} onClick={() => at < chapters.length - 1 && go(null, chapters[at + 1].id)}><ArrowDown /></IconButton>
      </div>
    </nav>
  )
}
