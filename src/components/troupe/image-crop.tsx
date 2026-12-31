"use client"

import * as React from "react"
import { RotateCcw } from "lucide-react"
import { focusRing } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { Slider } from "@/components/troupe/slider"
import { cn } from "@/lib/utils"

export interface Crop {
  /** The middle of what is kept, from 0 to 1 across and down the picture. */
  x: number
  y: number
  /** 1 keeps as much as fits. */
  zoom: number
}
export const WHOLE_CROP: Crop = { x: 0.5, y: 0.5, zoom: 1 }
export interface ImageCropProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  /** Names the picture. */
  label: string
  /** Address of the picture. */
  src: string
  value: Crop
  onValueChange: (value: Crop) => void
  /** Width divided by height of what is kept. */
  ratio?: number
  /** Shows a circle, for a picture of a person. */
  round?: boolean
  /** How near one can come. */
  maxZoom?: number
}
/** Cuts the picture as chosen, in the browser. */
export async function cutImage(src: string, { x, y, zoom }: Crop, { ratio = 1, width = 800 } = {}): Promise<Blob> {
  const img = new Image()
  img.crossOrigin = "anonymous"
  img.src = src
  await img.decode()
  const w = Math.min(img.naturalWidth, img.naturalHeight * ratio) / zoom
  const canvas = Object.assign(document.createElement("canvas"), { width, height: Math.round(width / ratio) })
  canvas.getContext("2d")!.drawImage(img, x * img.naturalWidth - w / 2, y * img.naturalHeight - w / ratio / 2, w, w / ratio, 0, 0, canvas.width, canvas.height)
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("The picture could not be cut"))), "image/png"))
}

/** Choose what part of a picture is kept. Drag it, use the arrow keys, and pull the slider to come nearer. */
export function ImageCrop({ label, src, value, onValueChange, ratio = 1, round, maxZoom = 4, className, ...props }: ImageCropProps) {
  const [shape, setShape] = React.useState(1)
  const from = React.useRef<{ x: number; y: number; at: Crop } | null>(null)
  // How much of the picture is seen, across and down.
  const seen = { w: Math.min(1, ratio / shape) / value.zoom, h: Math.min(1, shape / ratio) / value.zoom }
  const put = (next: Partial<Crop>) => {
    const zoom = Math.max(1, Math.min(maxZoom, next.zoom ?? value.zoom))
    const [w, h] = [Math.min(1, ratio / shape) / zoom, Math.min(1, shape / ratio) / zoom]
    const keep = (v: number, half: number) => +Math.max(half, Math.min(1 - half, v)).toFixed(4)
    onValueChange({ x: keep(next.x ?? value.x, w / 2), y: keep(next.y ?? value.y, h / 2), zoom: +zoom.toFixed(2) })
  }
  const far = Math.round(value.x * 100)
  return (
    <div data-slot="image-crop" className={cn("grid gap-3 text-sm", className)} {...props}>
      <div
        role="group" tabIndex={0} aria-label={`${label}. Move it with the arrow keys`} aria-describedby={undefined} className={cn("relative touch-none overflow-hidden bg-muted select-none", from.current ? "cursor-grabbing" : "cursor-grab", focusRing)} style={{ aspectRatio: ratio }}
        onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), (from.current = { x: e.clientX, y: e.clientY, at: value }))}
        onPointerMove={(e) => { const f = from.current; if (!f) return; const b = e.currentTarget.getBoundingClientRect(); put({ x: f.at.x - ((e.clientX - f.x) / b.width) * seen.w, y: f.at.y - ((e.clientY - f.y) / b.height) * seen.h }) }}
        onPointerUp={() => (from.current = null)} onPointerCancel={() => (from.current = null)}
        onKeyDown={(e) => {
          const by = e.shiftKey ? 0.1 : 0.02
          const move = { ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, -by], ArrowDown: [0, by] }[e.key]
          if (move) (e.preventDefault(), put({ x: value.x + move[0], y: value.y + move[1] }))
          if (e.key === "+" || e.key === "=") put({ zoom: value.zoom + 0.2 })
          if (e.key === "-") put({ zoom: value.zoom - 0.2 })
        }}
      >
        <img src={src} alt="" draggable={false} onLoad={(e) => setShape(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight || 1)} className="absolute max-w-none" style={{ width: `${100 / seen.w}%`, height: `${100 / seen.h}%`, left: `${(-(value.x - seen.w / 2) / seen.w) * 100}%`, top: `${(-(value.y - seen.h / 2) / seen.h) * 100}%` }} />
        {/* Thirds, as in a viewfinder. */}
        <span aria-hidden className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-50 mix-blend-difference">{Array.from({ length: 9 }, (_, i) => <span key={i} className={cn("border-white", i % 3 < 2 && "border-e", i < 6 && "border-b")} />)}</span>
        {round && <span aria-hidden className="pointer-events-none absolute inset-0 rounded-full shadow-[0_0_0_100vmax_rgb(0_0_0/.6)]" />}
      </div>
      <div className="flex items-center gap-3">
        <Slider label="How near" min={1} max={maxZoom} step={0.05} value={[value.zoom]} onValueChange={([zoom]) => put({ zoom })} formatValue={(v) => `${Math.round(v * 100)}%`} />
        <IconButton label="Start again" onClick={() => onValueChange(WHOLE_CROP)}><RotateCcw aria-hidden /></IconButton>
      </div>
      <p role="status" className="sr-only">{Math.round(value.zoom * 100)}%, {far}% across, {Math.round(value.y * 100)}% down</p>
    </div>
  )
}
