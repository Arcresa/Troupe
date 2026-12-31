"use client"

import * as React from "react"
import { Download, Maximize2, ZoomIn, ZoomOut } from "lucide-react"
import { fileName, saveFile } from "@/lib/troupe/files"
import { CodeBlock } from "@/components/troupe/code-block"
import { CopyButton } from "@/components/troupe/copy-button"
import { Dialog, DialogContent } from "@/components/troupe/dialog"
import { IconButton } from "@/components/troupe/icon-button"
import { Notice } from "@/components/troupe/notice"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { Segmented } from "@/components/troupe/segmented"
import { TideField } from "@/components/troupe/tide-field"
import { cn } from "@/lib/utils"

export interface DiagramProps extends Omit<React.ComponentProps<"figure">, "children" | "title"> {
  /** Mermaid: flowchart, sequence, class, state, entity, Gantt, pie, mind map, timeline and the rest. */
  code: string
  /** What it shows. Also its name for screen readers. */
  title?: string
  /** The code is still being written. Half of it is not a mistake, so the last good picture stays. */
  streaming?: boolean
  /** Shows the buttons above it. */
  tools?: boolean
  /** Tallest it gets before it scrolls, in pixels. */
  maxHeight?: number
}
interface Drawn { svg: string; width: number; height: number }
/** The kit's own colours, handed to the drawing as custom properties: a change of theme needs no new picture. */
const LOOK = {
  primaryColor: "var(--card)", mainBkg: "var(--card)", primaryBorderColor: "var(--foreground)", nodeBorder: "var(--foreground)", primaryTextColor: "var(--foreground)", textColor: "var(--foreground)", nodeTextColor: "var(--foreground)", titleColor: "var(--foreground)",
  lineColor: "var(--foreground)", secondaryColor: "var(--agent-soft)", tertiaryColor: "var(--muted)", secondaryTextColor: "var(--foreground)", tertiaryTextColor: "var(--foreground)", clusterBkg: "var(--muted)", clusterBorder: "var(--input)", edgeLabelBackground: "var(--background)",
  actorBkg: "var(--card)", actorBorder: "var(--foreground)", actorTextColor: "var(--foreground)", actorLineColor: "var(--input)", signalColor: "var(--foreground)", signalTextColor: "var(--foreground)", labelBoxBkgColor: "var(--muted)", labelTextColor: "var(--foreground)", loopTextColor: "var(--foreground)",
  noteBkgColor: "var(--agent-soft)", noteBorderColor: "var(--agent-line)", noteTextColor: "var(--foreground)", activationBkgColor: "var(--agent-soft)", activationBorderColor: "var(--agent-ink)",
  taskBkgColor: "var(--agent-ink)", taskBorderColor: "var(--agent-ink)", taskTextColor: "var(--background)", taskTextLightColor: "var(--background)", taskTextDarkColor: "var(--foreground)", taskTextOutsideColor: "var(--foreground)", activeTaskBkgColor: "var(--agent-soft)", activeTaskBorderColor: "var(--agent-ink)", doneTaskBkgColor: "var(--input)", doneTaskBorderColor: "var(--input)", sectionBkgColor: "var(--muted)", altSectionBkgColor: "var(--background)", sectionBkgColor2: "var(--muted)", gridColor: "var(--border)", todayLineColor: "var(--ring)",
  pie1: "var(--agent-ink)", pie2: "var(--tone-near, var(--input))", pie3: "var(--tone-far, var(--quiet))", pie4: "var(--tone-pop, var(--muted))", pieStrokeColor: "var(--background)", pieOuterStrokeColor: "var(--foreground)", pieSectionTextColor: "var(--background)", pieLegendTextColor: "var(--foreground)", pieTitleTextColor: "var(--foreground)",
  fontFamily: "inherit",
}
const vars = Object.fromEntries(Object.entries(LOOK).map(([k, v]) => [`--mermaid-${k}`, v])) as React.CSSProperties
let count = 0

/** The library is only fetched when there is a diagram on the page. */
async function draw(code: string): Promise<Drawn> {
  const { default: mermaid } = await import("mermaid")
  mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "base", fontFamily: "sans-serif", themeVariables: { fontSize: "14px" } })
  const { svg } = await mermaid.render(`tp-diagram-${++count}`, code)
  const box = /viewBox="([^"]+)"/.exec(svg)?.[1].split(/[\s,]+/).map(Number) ?? [0, 0, 600, 400]
  // The box round it has the name, so the drawing itself stays quiet for screen readers.
  return { svg: svg.replace(/^<svg([^>]*)>/, (_, rest: string) => `<svg aria-hidden="true"${rest.replace(/ (?:role|aria-[a-z]+)="[^"]*"/g, "")}>`), width: box[2], height: box[3] }
}

/** A diagram an agent wrote as text. It is drawn in the kit's own look, can be looked at closely, and gives its text back. */
export function Diagram({ code, title = "Diagram", streaming, tools = true, maxHeight = 460, className, ...props }: DiagramProps) {
  const [drawn, setDrawn] = React.useState<Drawn | null>(null)
  const [wrong, setWrong] = React.useState("")
  const [view, setView] = React.useState("picture")
  const [zoom, setZoom] = React.useState(1)
  const [large, setLarge] = React.useState(false)
  const box = React.useRef<HTMLDivElement>(null)
  const [room, setRoom] = React.useState(600)
  React.useEffect(() => {
    let old = false
    // A moment of rest, so that a diagram that is still being written is not drawn for every letter.
    const t = setTimeout(() => draw(code).then((d) => !old && (setDrawn(d), setWrong("")), (e: unknown) => !old && setWrong(e instanceof Error ? e.message : String(e))), streaming ? 180 : 0)
    return () => ((old = true), clearTimeout(t))
  }, [code, streaming])
  React.useEffect(() => {
    if (!box.current) return
    const watch = new ResizeObserver(([e]) => setRoom(e.contentRect.width))
    watch.observe(box.current)
    return () => watch.disconnect()
  }, [])
  const failed = wrong && !streaming
  // Never larger than it was drawn, and never so small that its words can't be read. Then it scrolls.
  const fit = drawn ? Math.max(0.66, Math.min(1, (room - 40) / drawn.width)) : 1
  const picture = (scale: number) => drawn && <div role="img" aria-label={title} style={{ ...vars, width: drawn.width * scale, height: drawn.height * scale }} className="m-auto shrink-0 [&_svg]:size-full! [&_svg]:max-w-none!" dangerouslySetInnerHTML={{ __html: drawn.svg }} />
  const save = () => {
    // A file has no theme around it, so the colours of this moment are written into it.
    const css = getComputedStyle(box.current!)
    const fixed = Object.entries(LOOK).map(([k, v]) => `--mermaid-${k}:${v.replace(/var\((--[\w-]+)(?:,[^)]*\))?[^)]*\)/g, (_, n: string) => css.getPropertyValue(n).trim() || "#888")}`).join(";")
    saveFile(`${fileName(title, "diagram")}.svg`, new Blob([drawn!.svg.replace('style="', `style="${fixed.replaceAll('"', "'")};`)], { type: "image/svg+xml" }))
  }
  return (
    <figure data-slot="diagram" className={cn("relative min-w-0 overflow-hidden rounded-lg border border-border bg-background text-sm", className)} {...props}>
      {tools && (
        <figcaption className="flex min-h-11 flex-wrap items-center gap-x-1 gap-y-1 border-b border-border py-1 ps-4 pe-1.5">
          <span className="min-w-24 flex-1 truncate font-medium">{title}</span>
          {drawn && view === "picture" && <span className="flex"><IconButton label="Smaller" disabled={zoom <= 0.5} onClick={() => setZoom(Math.max(0.5, zoom / 1.25))}><ZoomOut aria-hidden /></IconButton><IconButton label="Larger" disabled={zoom >= 3} onClick={() => setZoom(Math.min(3, zoom * 1.25))}><ZoomIn aria-hidden /></IconButton><IconButton label="Open large" onClick={() => setLarge(true)}><Maximize2 aria-hidden /></IconButton><IconButton label="Save as SVG" onClick={save}><Download aria-hidden /></IconButton></span>}
          <CopyButton value={code} label="Copy as text" />
          <Segmented label="Show" value={view} onValueChange={setView} options={[{ value: "picture", label: "Picture" }, { value: "text", label: "Text" }]} />
        </figcaption>
      )}
      <div ref={box} className="relative">
        {view === "text" ? <CodeBlock title="Mermaid" code={code} className="rounded-none bg-transparent" /> : failed ? (
          <div className="grid gap-3 p-4"><Notice kind="error" title="This diagram can't be drawn"><span className="font-mono text-[13px] whitespace-pre-wrap">{wrong.split("\n")[0]}</span></Notice><CodeBlock title="What was written" code={code} /></div>
        ) : drawn ? (
          <ScrollArea label={`${title}, drawing`} orientation="both" viewportClassName="[&>div]:grid! [&>div]:min-w-full" style={{ height: Math.min(maxHeight, Math.max(96, drawn.height * fit * zoom + 40)) }}><div className="tp-word grid p-5">{picture(fit * zoom)}</div></ScrollArea>
        ) : (
          <div role="status" className="relative grid h-52 place-items-center"><TideField shape="all" level={0.5} speed={1.4} /><span className="relative bg-background px-3 py-1">Drawing the diagram</span></div>
        )}
      </div>
      <Dialog open={large} onOpenChange={setLarge}>
        <DialogContent title={title} size="full" className="grid grid-rows-[auto_minmax(0,1fr)]"><ScrollArea label={title} orientation="both" className="min-h-0" viewportClassName="[&>div]:grid! [&>div]:min-h-full [&>div]:min-w-full"><div className="grid min-h-full p-4">{drawn && picture(Math.min(2.2, (innerWidth - 120) / drawn.width, (innerHeight - 180) / drawn.height))}</div></ScrollArea></DialogContent>
      </Dialog>
    </figure>
  )
}
