"use client"

import * as React from "react"
import { type ArtworkKind, artworkLevels, levelsToSvg } from "@/lib/troupe/art"
import { resolveTone, toneVars } from "@/lib/troupe/tones"
import { DotCanvas } from "@/components/troupe/dot-canvas"
import { cn } from "@/lib/utils"

export interface ArtworkProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** What kind of picture it is. */
  kind: ArtworkKind
  /** Any words. The same words always give the same picture. */
  seed?: string
  /** What it shows, for people who can't see it. Leave it out when it is only there to be pretty. */
  label?: string
  /** Width divided by height. */
  ratio?: number
  /** Dots across. More dots, finer drawing. As many as fit sharply when left out. */
  cells?: number
  /** One of the twelve colours, or a hex number. Taken from the agent in scope when left out. */
  tone?: string
  /** Water moves, tiles turn, a city goes round. */
  live?: boolean
}

/** A picture grown from a word: a sun over water, a map, arches, tiles, waves, cloth, a city or hills. */
export function Artwork({ kind, seed = "troupe", label, ratio = 4 / 3, cells: given, tone, live, className, style, ...props }: ArtworkProps) {
  const host = React.useRef<HTMLDivElement>(null)
  const [fit, setFit] = React.useState(200)
  React.useLayoutEffect(() => {
    if (given) return
    // A dot covers whole pixels, at least two. Anything else would show a pattern of its own.
    const measure = () => { const w = host.current!.clientWidth; if (w) setFit(Math.max(24, Math.round(w / Math.max(2, Math.ceil(w / 240))))) }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(host.current!)
    return () => watch.disconnect()
  }, [given])
  const cells = given ?? fit
  const draw = React.useCallback((time: number) => artworkLevels(kind, { seed, cells, ratio, time }), [kind, seed, cells, ratio])
  return (
    <div ref={host} data-slot="artwork" className={cn("w-full overflow-hidden bg-[#0e0e0d]", className)} style={{ aspectRatio: ratio, ...(tone && toneVars(tone)), ...style } as React.CSSProperties} {...props}>
      <DotCanvas draw={draw} of={`${kind}/${seed}/${ratio}/${given ?? ""}`} label={label} live={live} pace={kind === "city" || kind === "terrain" ? 240 : 120} />
    </div>
  )
}
/** The same picture as an SVG file. */
export function artworkToSvg(kind: ArtworkKind, { seed = "troupe", ratio = 4 / 3, cells = 240, tone = "signal", ground = "#0e0e0d", title }: { seed?: string; ratio?: number; cells?: number; tone?: string; ground?: string; title?: string } = {}) {
  const t = resolveTone(tone)
  return levelsToSvg(artworkLevels(kind, { seed, ratio, cells }).levels, cells, [t.shade, t.body, t.tile, t.pop], { ground, title })
}
