"use client"

import * as React from "react"
import { Download } from "lucide-react"
import { fileName, saveFile } from "@/lib/troupe/files"
import { announce } from "@/hooks/troupe/use-announce"
import { IconButton } from "@/components/troupe/icon-button"
import { type LightboxPicture, LightboxThumb, LightboxView } from "@/components/troupe/lightbox"
import { cn } from "@/lib/utils"

export interface GroupedPhoto extends LightboxPicture {
  /** Width divided by height. Known before it has arrived, so nothing jumps. */
  ratio?: number
}
export interface PhotoGroupProps extends Omit<React.ComponentProps<"figure">, "children"> {
  /** What they show together. */
  label: string
  /** In the order they are shown. */
  photos: GroupedPhoto[]
  /** Fitted together in rows without cutting anything off, one large with the rest beside it, or a strip to scroll. */
  layout?: "rows" | "lead" | "strip"
  /** How many are shown. The last one says how many more there are. */
  most?: number
  /** Pixels between them. */
  gap?: number
  /** Shows a button that puts them together in one file. Needs pictures with an address. */
  combine?: boolean
}
/** How many stand in each row. */
const ROWS: Record<number, number[]> = { 1: [1], 2: [2], 3: [1, 2], 4: [2, 2], 5: [2, 3], 6: [3, 3], 7: [2, 3, 2], 8: [3, 2, 3], 9: [3, 3, 3] }
const rowsOf = (photos: GroupedPhoto[]) => {
  const r = photos.map((p) => p.ratio ?? 4 / 3)
  // Three upright ones look better side by side than one of them very large.
  const plan = photos.length === 3 && r.every((v) => v < 1.1) ? [3] : (ROWS[photos.length] ?? [photos.length])
  let at = 0
  return plan.map((n) => photos.slice(at, (at += n)))
}

/** Puts pictures together in one, laid out in the same rows, in the browser. */
export async function combinePhotos(photos: GroupedPhoto[], { width = 1600, gap = 12, ground = "#ffffff" } = {}): Promise<Blob> {
  const all = await Promise.all(photos.filter((p) => p.src).map(async (p) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.src = p.src!
    await img.decode()
    return { ...p, img, ratio: img.naturalWidth / img.naturalHeight || (p.ratio ?? 4 / 3) }
  }))
  const rows = rowsOf(all) as (typeof all)[]
  const heights = rows.map((row) => (width - gap * (row.length - 1)) / row.reduce((a, p) => a + p.ratio, 0))
  const canvas = Object.assign(document.createElement("canvas"), { width, height: Math.round(heights.reduce((a, b) => a + b, 0) + gap * (rows.length - 1)) })
  const pen = canvas.getContext("2d")!
  pen.fillStyle = ground
  pen.fillRect(0, 0, canvas.width, canvas.height)
  let y = 0
  rows.forEach((row, i) => {
    let x = 0
    for (const p of row) (pen.drawImage(p.img, x, y, p.ratio * heights[i], heights[i]), (x += p.ratio * heights[i] + gap))
    y += heights[i] + gap
  })
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("The pictures could not be put together"))), "image/png"))
}

/** Several pictures as one, in a reply. Every one of them opens large, and they can be saved together. */
export function PhotoGroup({ label, photos, layout = "rows", most = 6, gap = 4, combine, className, ...props }: PhotoGroupProps) {
  const [at, setAt] = React.useState<number | null>(null)
  const box = React.useRef<HTMLUListElement>(null)
  const shown = layout === "strip" ? photos : photos.slice(0, Math.max(1, Math.min(9, most)))
  const more = photos.length - shown.length
  if (!photos.length) return null
  const thumb = (p: GroupedPhoto, style: React.CSSProperties, look?: string) => {
    const i = photos.indexOf(p)
    return <LightboxThumb key={p.id} picture={p} onOpen={() => setAt(i)} style={style} className={look}>{more > 0 && p === shown.at(-1) && <span className="pointer-events-none absolute inset-0 grid place-items-center bg-black/60 font-heading text-3xl font-semibold text-white">+{more}<span className="sr-only"> more</span></span>}</LightboxThumb>
  }
  const save = async () => {
    try { saveFile(`${fileName(label, "pictures")}.png`, await combinePhotos(photos)) } catch { announce("These pictures can't be put together here") }
  }
  const [lead, ...rest] = shown
  return (
    <figure data-slot="photo-group" className={cn("group/photos min-w-0 text-sm", className)} {...props}>
      <div className="relative overflow-hidden rounded-lg">
        {layout === "rows" ? (
          <ul ref={box} role="list" aria-label={label} className="flex flex-wrap" style={{ gap }}>
            {rowsOf(shown).map((row, r) => { const sum = row.reduce((a, p) => a + (p.ratio ?? 4 / 3), 0); return row.map((p) => thumb(p, { flex: `0 0 calc((100% - ${gap * (row.length - 1)}px) * ${((p.ratio ?? 4 / 3) / sum).toFixed(5)})`, aspectRatio: p.ratio ?? 4 / 3 }, `tp-row-${r}`)) })}
          </ul>
        ) : layout === "lead" ? (
          <ul ref={box} role="list" aria-label={label} className="grid" style={{ gap, gridTemplateColumns: rest.length ? `minmax(0, ${Math.max(2, rest.length)}fr) minmax(0, 1fr)` : undefined, gridTemplateRows: `repeat(${Math.max(1, rest.length)}, minmax(0, 1fr))`, aspectRatio: rest.length ? 16 / 10 : (lead.ratio ?? 4 / 3) }}>
            {thumb(lead, { gridRow: `span ${Math.max(1, rest.length)}` })}{rest.map((p) => thumb(p, {}))}
          </ul>
        ) : (
          <ul ref={box} role="list" aria-label={label} tabIndex={0} className="flex h-56 snap-x overflow-x-auto outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring" style={{ gap }}>{shown.map((p) => thumb(p, { aspectRatio: p.ratio ?? 4 / 3, height: "100%", flexShrink: 0 }, "snap-start"))}</ul>
        )}
        {combine && photos.some((p) => p.src) && <IconButton label="Save them as one picture" variant="outline" onClick={save} className="absolute end-2 bottom-2 bg-background opacity-0 group-focus-within/photos:opacity-100 group-hover/photos:opacity-100 pointer-coarse:opacity-100"><Download aria-hidden /></IconButton>}
      </div>
      <figcaption className="pt-1.5 text-quiet">{label}<span className="tabular-nums">, {photos.length} {photos.length === 1 ? "picture" : "pictures"}</span></figcaption>
      <LightboxView pictures={photos} at={at} onAtChange={setAt} onClosed={(i) => { const all = box.current?.querySelectorAll("button"); all?.[Math.min(i, all.length - 1)]?.focus() }} />
    </figure>
  )
}
