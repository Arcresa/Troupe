"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight, Download, Maximize2 } from "lucide-react"
import { Button, focusRing } from "@/components/troupe/button"
import { Dialog, DialogContent } from "@/components/troupe/dialog"
import { IconButton } from "@/components/troupe/icon-button"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { cn } from "@/lib/utils"

export interface DocumentPage {
  id: string
  /** What is on it: "Stairs". Read out in place of the picture. */
  title: string
  /** A picture of the page. */
  src?: string
  /** Or the page itself. It is drawn 800 pixels wide and made to fit. */
  content?: React.ReactNode
}
export interface DocumentPreviewProps extends Omit<React.ComponentProps<"figure">, "children"> {
  /** Name of the file. */
  name: string
  /** In order. */
  pages: DocumentPage[]
  /** The page that is shown, counted from 0. */
  value?: number
  onValueChange?: (page: number) => void
  /** Width divided by height. 0.707 is a sheet of A4, 1.778 a slide. */
  ratio?: number
  /** Small pages beside the large one. */
  overview?: boolean
  /** Shows a button that fetches the file. */
  onDownload?: () => void
}
/** Draws a page at its own size and scales it, so that lines break the same way however small it gets. */
function Page({ page, ratio }: { page: DocumentPage; ratio: number }) {
  const box = React.useRef<HTMLDivElement>(null)
  const [scale, setScale] = React.useState(0)
  React.useEffect(() => {
    const watch = new ResizeObserver(([e]) => setScale(e.contentRect.width / 800))
    watch.observe(box.current!)
    return () => watch.disconnect()
  }, [])
  return (
    <div ref={box} className="relative w-full overflow-hidden bg-white text-[#0e0e0d] [color-scheme:light]" style={{ aspectRatio: ratio }}>
      {page.src ? <img src={page.src} alt="" className="size-full object-contain" /> : scale > 0 && <div className="absolute start-0 top-0 origin-top-left rtl:origin-top-right" style={{ width: 800, height: 800 / ratio, transform: `scale(${scale})` }}>{page.content}</div>}
    </div>
  )
}

/** A report, a drawing set or slides, page by page. Good for showing what was made without leaving the conversation. */
export function DocumentPreview({ name, pages, value, onValueChange, ratio = 0.707, overview = true, onDownload, className, ...props }: DocumentPreviewProps) {
  const [own, setOwn] = React.useState(0)
  const [large, setLarge] = React.useState(false)
  const n = pages.length
  const at = Math.max(0, Math.min(n - 1, value ?? own))
  const page = pages[at]
  if (!page) return null
  const go = (i: number) => { const to = Math.max(0, Math.min(n - 1, i)); setOwn(to); onValueChange?.(to) }
  const keys = (e: React.KeyboardEvent) => {
    const to = { ArrowRight: at + 1, PageDown: at + 1, ArrowLeft: at - 1, PageUp: at - 1, Home: 0, End: n - 1 }[e.key]
    if (to !== undefined) (e.preventDefault(), go(to))
  }
  const turn = <span className="flex items-center"><IconButton label="Page before" disabled={!at} onClick={() => go(at - 1)}><ChevronLeft aria-hidden className="rtl:rotate-180" /></IconButton><span role="status" className="min-w-14 text-center tabular-nums"><span className="sr-only">Page </span>{at + 1}<span className="text-quiet"> of {n}</span><span className="sr-only">, {page.title}</span></span><IconButton label="Next page" disabled={at === n - 1} onClick={() => go(at + 1)}><ChevronRight aria-hidden className="rtl:rotate-180" /></IconButton></span>
  const upright = ratio < 1
  return (
    <figure data-slot="document-preview" className={cn("@container min-w-0 overflow-hidden rounded-lg border border-border bg-muted text-sm", className)} {...props}>
      <figcaption className="flex min-h-11 flex-wrap items-center gap-x-1 border-b border-border bg-background py-1 ps-4 pe-1.5">
        <span className="min-w-24 flex-1 truncate font-medium">{name}</span>{turn}
        <IconButton label="Open large" onClick={() => setLarge(true)}><Maximize2 aria-hidden /></IconButton>
        {onDownload && <IconButton label="Download" onClick={onDownload}><Download aria-hidden /></IconButton>}
      </figcaption>
      <div className={cn("grid", overview && n > 1 && (upright ? "@md:grid-cols-[6.5rem_minmax(0,1fr)]" : "grid-rows-[minmax(0,1fr)_auto]"))}>
        {overview && n > 1 && (
          <ScrollArea label="All pages" orientation={upright ? "vertical" : "horizontal"} className={cn("border-border bg-background", upright ? "@max-md:hidden max-h-[34rem] border-e" : "order-2 border-t")}>
            <ol className={cn("flex gap-2.5 p-2.5", upright && "flex-col")}>
              {pages.map((p, i) => <li key={p.id} className={cn("relative shrink-0 rounded-sm border border-border", !upright && "w-28", i === at && "outline-2 outline-offset-1 outline-foreground")}><span aria-hidden inert className="block"><Page page={p} ratio={ratio} /></span><Button variant="bare" aria-label={`Page ${i + 1}, ${p.title}`} aria-current={i === at ? "page" : undefined} onClick={() => go(i)} className={cn("absolute inset-0 rounded-sm", focusRing)} /></li>)}
            </ol>
          </ScrollArea>
        )}
        <div role="group" tabIndex={0} aria-label={`${name}, page ${at + 1}: ${page.title}`} onKeyDown={keys} className={cn("grid min-w-0 place-items-center p-4 @md:p-6", focusRing, "focus-visible:-outline-offset-2")}>
          <div key={page.id} className={cn("tp-word w-full border border-border shadow-float", upright ? "max-w-[22rem]" : "max-w-3xl")}><Page page={page} ratio={ratio} /></div>
        </div>
      </div>
      <Dialog open={large} onOpenChange={setLarge}>
        <DialogContent title={name} description={page.title} size="full" className="grid grid-rows-[auto_minmax(0,1fr)_auto]" onKeyDown={keys}>
          <ScrollArea label={page.title} className="min-h-0 bg-muted"><div className={cn("mx-auto p-6", upright ? "max-w-3xl" : "max-w-6xl")}><Page page={page} ratio={ratio} /></div></ScrollArea>
          <div className="flex justify-center">{turn}</div>
        </DialogContent>
      </Dialog>
    </figure>
  )
}
