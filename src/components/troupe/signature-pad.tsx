"use client"

import * as React from "react"
import { Eraser, Undo2 } from "lucide-react"
import { Button } from "@/components/troupe/button"
import { Input } from "@/components/troupe/input"
import { Segmented } from "@/components/troupe/segmented"
import { cn } from "@/lib/utils"

export interface Signature {
  how: "drawn" | "typed"
  /** Each stroke as x and y, from 0 to 1 across and in the same unit down. */
  strokes: [number, number][][]
  name: string
}
export const NO_SIGNATURE: Signature = { how: "drawn", strokes: [], name: "" }

export interface SignaturePadProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  /** Says what is signed: "Your signature under sheet A-301". */
  label: string
  value: Signature
  onValueChange: (value: Signature) => void
  /** Width divided by height. */
  ratio?: number
  /** Thickness of the pen, in pixels. */
  pen?: number
}
const smooth = (s: [number, number][]) => {
  const p = s.map(([x, y]) => [x * 600, y * 600])
  if (p.length < 3) return `M${p.map((q) => q.join(" ")).join("L")}${p.length === 1 ? "h.1" : ""}`
  let d = `M${p[0][0]} ${p[0][1]}`
  for (let i = 1; i < p.length - 1; i++) d += `Q${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)} ${((p[i][0] + p[i + 1][0]) / 2).toFixed(1)} ${((p[i][1] + p[i + 1][1]) / 2).toFixed(1)}`
  return d
}
/** The drawn signature as an SVG file. */
export function signatureToSvg({ strokes }: Signature, { ratio = 3, pen = 2.5 } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 ${600 / ratio}" fill="none" stroke="#0e0e0d" stroke-width="${pen}" stroke-linecap="round" stroke-linejoin="round">${strokes.map((s) => `<path d="${smooth(s)}"/>`).join("")}</svg>`
}

/** Sign with a finger, a pen or a mouse, or by typing your name. Both count. */
export function SignaturePad({ label, value, onValueChange, ratio = 3, pen = 2.5, className, ...props }: SignaturePadProps) {
  const [now, setNow] = React.useState<[number, number][] | null>(null)
  const line = React.useRef<[number, number][] | null>(null)
  const at = (e: { clientX: number; clientY: number }, el: Element): [number, number] => { const b = el.getBoundingClientRect(); return [+((e.clientX - b.left) / b.width).toFixed(4), +((e.clientY - b.top) / b.width).toFixed(4)] }
  const all = now ? [...value.strokes, now] : value.strokes
  const lift = () => { if (line.current) onValueChange({ ...value, strokes: [...value.strokes, line.current] }); line.current = null; setNow(null) }
  return (
    <div role="group" aria-label={label} data-slot="signature-pad" className={cn("grid gap-2.5 text-sm", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented label="How to sign" value={value.how} onValueChange={(how) => onValueChange({ ...value, how: how as Signature["how"] })} options={[{ value: "drawn", label: "Draw" }, { value: "typed", label: "Type" }]} />
        {value.how === "drawn" && <span className="flex gap-1"><Button variant="ghost" size="sm" disabled={!value.strokes.length} onClick={() => onValueChange({ ...value, strokes: value.strokes.slice(0, -1) })}><Undo2 aria-hidden />Undo</Button><Button variant="ghost" size="sm" disabled={!value.strokes.length} onClick={() => onValueChange({ ...value, strokes: [] })}><Eraser aria-hidden />Clear</Button></span>}
      </div>
      {value.how === "drawn" ? (
        <div className="relative w-full overflow-hidden rounded-md border border-input bg-card" style={{ aspectRatio: ratio }}>
          <span aria-hidden className="absolute inset-x-6 bottom-[24%] border-t border-dashed border-input" />
          {!all.length && <span aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center text-quiet">Sign here</span>}
          <svg
            role="img" aria-label={all.length ? `Signed, ${all.length} ${all.length === 1 ? "stroke" : "strokes"}` : "Not signed yet. To sign with the keyboard, choose Type."} viewBox={`0 0 600 ${600 / ratio}`}
            className="absolute inset-0 size-full cursor-crosshair touch-none text-foreground" fill="none" stroke="currentColor" strokeWidth={pen} strokeLinecap="round" strokeLinejoin="round"
            onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); line.current = [at(e, e.currentTarget)]; setNow(line.current) }}
            onPointerMove={(e) => {
              if (!line.current) return
              // A fast pen makes more points than there are frames.
              const more = e.nativeEvent.getCoalescedEvents?.() ?? []
              line.current = [...line.current, ...(more.length ? more : [e]).map((p) => at(p, e.currentTarget))]
              setNow(line.current)
            }}
            onPointerUp={lift} onPointerCancel={lift}
          >{all.map((s, i) => <path key={i} d={smooth(s)} />)}</svg>
        </div>
      ) : (
        <Input aria-label="Your full name" autoComplete="name" placeholder="Your full name" value={value.name} onChange={(e) => onValueChange({ ...value, name: e.target.value })} className="h-14 font-heading text-2xl" />
      )}
    </div>
  )
}
