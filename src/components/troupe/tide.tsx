"use client"

import * as React from "react"
import { crossing, frontOf, line, lineAt, paintTide, tideColours } from "@/lib/troupe/tide"
import { toneVars } from "@/lib/troupe/tones"
import { isStill } from "@/hooks/troupe/use-steps"
import { cn } from "@/lib/utils"

export interface TideProps extends React.ComponentProps<"div"> {
  /** What is shown now: "asking", "allowed". When it changes, the tide carries the old content away and leaves the new one behind. */
  of: string | number
  /** Where it starts. "press" is the button that was pressed. */
  from?: "press" | "center" | "top" | "bottom" | "start" | "end"
  /** One of the twelve colours, or a hex number. Taken from the agent in scope when left out. */
  tone?: string
  /** "line" is a narrow band that passes quickly, for cards and rows. "wave" fills the surface and drains away, for one large moment on a page. */
  look?: "line" | "wave"
  /** How long it takes, in milliseconds. 420 for a line and 900 for a wave when left out. */
  duration?: number
  /** Width of one dot in pixels. */
  dot?: number
  /** Called when the last dot has gone. */
  onSettled?: () => void
}
interface Before { copy: HTMLElement; height: number }

/** A picture of what was there, with nothing in it that can be reached or read. */
function pictureOf(box: HTMLElement): HTMLElement {
  const copy = box.cloneNode(true) as HTMLElement
  const [was, is] = [box.querySelectorAll("canvas"), copy.querySelectorAll("canvas")]
  is.forEach((c, i) => { if (was[i].width && was[i].height) c.getContext("2d")?.drawImage(was[i], 0, 0) })
  for (const el of [copy, ...copy.querySelectorAll("*")]) for (const name of ["id", "name", "for", "aria-labelledby", "aria-describedby", "aria-controls", "data-prop"]) el.removeAttribute(name)
  return copy
}
/** The last moment at which the old content is still there is just before React changes the page. Only a class is told about it. */
class Keeper extends React.Component<{ of: string | number; box: React.RefObject<HTMLDivElement | null>; onTurn: (before: Before) => void; children: React.ReactNode }> {
  getSnapshotBeforeUpdate(last: { of: string | number }): Before | null {
    const box = this.props.box.current
    return last.of !== this.props.of && box && !isStill() ? { copy: pictureOf(box), height: box.offsetHeight } : null
  }
  componentDidUpdate(_: unknown, __: unknown, before: Before | null) {
    if (before) this.props.onTurn(before)
  }
  render() {
    return <div ref={this.props.box} className="min-w-0">{this.props.children}</div>
  }
}

/** Carries one state of something into the next: colours cross it from the button that was pressed, and behind them it is already different. */
export function Tide({ of, from = "press", tone, look = "line", duration = look === "wave" ? 900 : 420, dot = 4, onSettled, className, style, children, onPointerDownCapture, onKeyDownCapture, ...props }: TideProps) {
  const host = React.useRef<HTMLDivElement>(null)
  const box = React.useRef<HTMLDivElement>(null)
  const old = React.useRef<HTMLDivElement>(null)
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const pressed = React.useRef<{ x: number; y: number; at: number } | null>(null)
  const running = React.useRef(0)
  const settled = React.useRef(onSettled)
  settled.current = onSettled
  React.useEffect(() => () => cancelAnimationFrame(running.current), [])

  const turn = ({ copy, height }: Before) => {
    const [h, b, o, c] = [host.current, box.current, old.current, canvas.current]
    if (!h || !b || !o || !c) return
    cancelAnimationFrame(running.current)
    const [wide, tall] = [h.offsetWidth, Math.max(b.offsetHeight, 1)]
    const most = Math.max(height, tall)
    o.replaceChildren(copy)
    const press = pressed.current && performance.now() - pressed.current.at < 1500 ? pressed.current : null
    const rtl = getComputedStyle(h).direction === "rtl"
    const start = from === "press" && press ? press : { x: from === "start" || from === "end" ? ((from === "end") !== rtl ? wide : 0) : wide / 2, y: from === "top" ? 0 : from === "bottom" || from === "press" ? height : height / 2 }
    const colours = tideColours(getComputedStyle(h))
    const round = [...b.children].map((x) => getComputedStyle(x).borderRadius).find((r) => parseFloat(r) > 0) ?? "0px"
    const [w, hh] = [Math.ceil(wide / dot), Math.ceil(most / dot)]
    c.style.setProperty("--tide-dot", `${dot}px`)
    Object.assign(c.style, { width: `${w * dot}px`, height: `${hh * dot}px` })
    c.parentElement!.style.borderRadius = round
    const reach = Math.max(Math.hypot(start.x, start.y), Math.hypot(wide - start.x, start.y), Math.hypot(start.x, most - start.y), Math.hypot(wide - start.x, most - start.y))
    h.dataset.tide = "running"
    const began = performance.now()
    let last = -1
    const step = (now: number) => {
      const t = Math.min(1, (now - began) / duration)
      running.current = requestAnimationFrame(step)
      // About thirty pictures a second, each one sharp.
      const n = Math.floor((now - began) / 32)
      if (n === last && t < 1) return
      last = n
      // The new content begins under the densest part, so nobody sees the seam.
      const r = Math.max(0, (look === "wave" ? frontOf(t) - 0.08 : lineAt(t) - 0.02) * reach)
      b.style.maskImage = `radial-gradient(circle at ${start.x}px ${start.y}px, #000 ${r}px, #0000 ${r}px)`
      o.style.maskImage = `radial-gradient(circle at ${start.x}px ${start.y}px, #0000 ${r}px, #000 ${r}px)`
      const grown = 1 - (1 - Math.min(1, t / 0.6)) ** 3
      const high = Math.round(height + (tall - height) * grown)
      h.style.height = `${high}px`
      c.parentElement!.style.height = `${high}px`
      paintTide(c, (look === "wave" ? crossing : line)(w, hh, t, { x: start.x / dot, y: start.y / dot }), colours)
      if (t < 1) return
      cancelAnimationFrame(running.current)
      o.replaceChildren()
      b.style.maskImage = h.style.height = ""
      c.width = 1
      delete h.dataset.tide
      settled.current?.()
    }
    step(began)
  }
  const point = (x: number, y: number) => { const r = host.current!.getBoundingClientRect(); const k = host.current!.offsetWidth / r.width || 1; pressed.current = { x: (x - r.left) * k, y: (y - r.top) * k, at: performance.now() } }
  return (
    <div
      ref={host} data-slot="tide" className={cn("group/tide relative min-w-0 data-[tide=running]:overflow-clip data-[tide=running]:[overflow-clip-margin:2px]", className)} style={{ ...(tone && toneVars(tone)), ...style } as React.CSSProperties}
      onPointerDownCapture={(e) => (point(e.clientX, e.clientY), onPointerDownCapture?.(e))}
      onKeyDownCapture={(e) => { const r = (e.target as HTMLElement).getBoundingClientRect(); point(r.left + r.width / 2, r.top + r.height / 2); onKeyDownCapture?.(e) }}
      {...props}
    >
      <Keeper of={of} box={box} onTurn={turn}>{children}</Keeper>
      <div ref={old} aria-hidden inert className="pointer-events-none absolute inset-x-0 top-0" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 hidden overflow-hidden group-data-[tide=running]/tide:block forced-colors:hidden"><canvas ref={canvas} width={1} height={1} className="block tp-tide-dots [image-rendering:pixelated]" /></div>
    </div>
  )
}

/** The wave alone, over whatever it lies in. It crosses once each time `play` changes, and never on arrival. */
export function TideWash({ play, from = "start", dot = 4, look = "line", duration = look === "wave" ? 900 : 480, className, ...props }: Omit<React.ComponentProps<"div">, "children"> & {
  /** Change it to send the wave. */
  play: string | number | boolean
  /** Where it starts. */
  from?: "start" | "end" | "center" | "bottom"
  /** Width of one dot in pixels. */
  dot?: number
  /** A narrow band, or a wave that fills the surface. */
  look?: "line" | "wave"
  /** How long it takes, in milliseconds. */
  duration?: number
}) {
  const host = React.useRef<HTMLDivElement>(null)
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const last = React.useRef(play)
  React.useEffect(() => {
    if (last.current === play) return
    last.current = play
    const [h, c] = [host.current, canvas.current]
    if (!h || !c || isStill()) return
    const [w, t] = [Math.ceil(h.offsetWidth / dot), Math.ceil(h.offsetHeight / dot)]
    if (!w || !t) return
    const colours = tideColours(getComputedStyle(h))
    const start = { x: from === "center" ? w / 2 : from === "bottom" ? w / 2 : (from === "end") !== (getComputedStyle(h).direction === "rtl") ? w : 0, y: from === "bottom" ? t : t / 2 }
    c.style.setProperty("--tide-dot", `${dot}px`)
    Object.assign(c.style, { width: `${w * dot}px`, height: `${t * dot}px`, display: "block" })
    const began = performance.now()
    const id = setInterval(() => {
      const at = Math.min(1, (performance.now() - began) / duration)
      paintTide(c, (look === "wave" ? crossing : line)(w, t, at, start), colours)
      if (at >= 1) (clearInterval(id), (c.style.display = "none"))
    }, 32)
    return () => (clearInterval(id), void (c.style.display = "none"))
  }, [play, from, dot, look, duration])
  return <div ref={host} aria-hidden data-slot="tide-wash" className={cn("pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] forced-colors:hidden", className)} {...props}><canvas ref={canvas} width={1} height={1} className="hidden tp-tide-dots [image-rendering:pixelated]" /></div>
}
