"use client"

import * as React from "react"
import { Pipette } from "lucide-react"
import { contrast, isHex } from "@/lib/troupe/tones"
import { Button, focusRing } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { InputGroup, InputGroupInput, InputGroupText } from "@/components/troupe/input-group"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/troupe/popover"
import { Slider } from "@/components/troupe/slider"
import { cn } from "@/lib/utils"

type HSV = [h: number, s: number, v: number]
export function toHsv(hex: string): HSV {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const [max, min] = [Math.max(r, g, b), Math.min(r, g, b)]
  const d = max - min
  const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, max ? d / max : 0, max]
}
export function fromHsv([h, s, v]: HSV): string {
  const f = (n: number) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)) }
  return "#" + [5, 3, 1].map((n) => Math.round(f(n) * 255).toString(16).padStart(2, "0")).join("").toUpperCase()
}
export interface ColorPickerProps {
  /** Names what the colour is for: "Main colour". */
  label: string
  /** As "#C8391A". */
  value: string
  onValueChange: (hex: string) => void
  /** Colours to start from. */
  swatches?: { name: string; hex: string }[]
  /** Says how well the colour reads on this one. */
  against?: string
  className?: string
}
/** A colour by eye, by number, or picked up from the screen. */
export function ColorPicker({ label, value, onValueChange, swatches, against, className }: ColorPickerProps) {
  const [hsv, setHsv] = React.useState<HSV>(() => toHsv(value))
  const [text, setText] = React.useState(value)
  const last = React.useRef(value)
  // Someone else changed it. The hue is kept where grey has none.
  if (value !== last.current) {
    last.current = value
    setText(value)
    const n = toHsv(value)
    setHsv([n[1] ? n[0] : hsv[0], n[1], n[2]])
  }
  const set = (next: HSV) => {
    const hex = fromHsv(next)
    setHsv(next)
    setText(hex)
    last.current = hex
    onValueChange(hex)
  }
  const [h, s, v] = hsv
  const plane = React.useRef<HTMLDivElement>(null)
  const at = (e: React.PointerEvent) => {
    const r = plane.current!.getBoundingClientRect()
    set([h, Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), 1 - Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))])
  }
  const Dropper = typeof window !== "undefined" ? (window as unknown as { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper : undefined
  const ratio = against && isHex(value) ? contrast(value, against) : null
  return (
    <div role="group" aria-label={label} data-slot="color-picker" className={cn("grid w-60 max-w-full gap-3", className)}>
      <div
        ref={plane} dir="ltr" role="slider" tabIndex={0} aria-label={`${label}, strength and light`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(s * 100)} aria-valuetext={`${Math.round(s * 100)}% strong, ${Math.round(v * 100)}% light`}
        onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), at(e))} onPointerMove={(e) => e.buttons && at(e)}
        onKeyDown={(e) => {
          const by = e.shiftKey ? 0.1 : 0.02
          const to = { ArrowLeft: [h, s - by, v], ArrowRight: [h, s + by, v], ArrowUp: [h, s, v + by], ArrowDown: [h, s, v - by] }[e.key] as HSV | undefined
          if (to) (e.preventDefault(), set([h, Math.max(0, Math.min(1, to[1])), Math.max(0, Math.min(1, to[2]))]))
        }}
        className={cn("relative h-36 cursor-crosshair touch-none border border-border forced-color-adjust-none", focusRing)}
        style={{ background: `linear-gradient(to top, #000, #0000), linear-gradient(to right, #fff, hsl(${h} 100% 50%))` }}
      >
        <span aria-hidden className="absolute size-4 -translate-1/2 border-2 border-white outline-1 outline-black" style={{ left: `${s * 100}%`, top: `${(1 - v) * 100}%`, background: value }} />
      </div>
      <div className="relative" dir="ltr">
        <span aria-hidden className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 forced-color-adjust-none" style={{ background: "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)" }} />
        <Slider label={`${label}, hue`} value={[h]} min={0} max={359} onValueChange={([n]) => set([n, s || 0.7, v || 0.8])} formatValue={(n) => `${Math.round(n)} degrees`} className="[&>[data-orientation]:first-child]:bg-transparent [&>[data-orientation]:first-child>*]:bg-transparent" />
      </div>
      <InputGroup>
        <InputGroupText aria-hidden><span className="size-4 border border-border forced-color-adjust-none" style={{ background: value }} /></InputGroupText>
        <InputGroupInput aria-label={`${label}, as a hex number`} value={text} spellCheck={false} maxLength={7} onChange={(e) => { const t = e.target.value.trim().toUpperCase(); const hex = t.startsWith("#") ? t : `#${t}`; setText(e.target.value); if (isHex(hex)) set(toHsv(hex)) }} onBlur={() => setText(value)} className="font-mono text-[13px]" />
        {Dropper && <IconButton label="Pick a colour from the screen" onClick={() => void new Dropper().open().then((c) => isHex(c.sRGBHex) && set(toHsv(c.sRGBHex.toUpperCase()))).catch(() => {})}><Pipette /></IconButton>}
      </InputGroup>
      {swatches && <div role="group" aria-label="Start from" className="flex flex-wrap gap-1.5">{swatches.map((w) => <Button variant="bare" key={w.hex} aria-label={w.name} aria-pressed={w.hex.toUpperCase() === value.toUpperCase()} onClick={() => set(toHsv(w.hex))} className={cn("tp-press size-6 border border-foreground/20 aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-foreground forced-color-adjust-none", focusRing)} style={{ background: w.hex }} />)}</div>}
      {ratio !== null && <p className="text-[13px] text-quiet">{ratio >= 4.5 ? "Easy to read" : ratio >= 3 ? "For large text and shapes only" : "Too faint to read"}, <span className="tabular-nums">{ratio.toFixed(1)} to 1</span></p>}
    </div>
  )
}
/** The same picker behind a small button that shows the colour. */
export function ColorField({ label, value, className, ...props }: ColorPickerProps) {
  return (
    <Popover>
      <PopoverTrigger aria-label={`${label}: ${value}`} data-slot="color-field" className={cn("tp-press flex h-9 w-full items-center gap-2.5 rounded-lg border border-input/80 bg-background px-2.5 text-start text-sm hover:border-input", focusRing, className)}>
        <span aria-hidden className="size-5 shrink-0 border border-foreground/20 forced-color-adjust-none" style={{ background: value }} /><span className="font-mono text-[13px]">{value}</span>
      </PopoverTrigger>
      <PopoverContent align="end" aria-label={label} className="w-auto"><ColorPicker label={label} value={value} {...props} /></PopoverContent>
    </Popover>
  )
}
