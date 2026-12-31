import * as React from "react"
import { Boundary } from "@/components/troupe/boundary"
import { DirectionProvider } from "@/components/troupe/direction"
import { Resizable } from "@/components/troupe/resizable"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { cn } from "@/lib/utils"
import { usePlay } from "./play/inspector"
import { type Play, PlayContext } from "./play/tuned"
import { Specimen, useWide } from "./lib"

export type Device = "desktop" | "tablet" | "phone"
const WHOLE = /^(pages\/|(apps|ways)\/(Whole|\w+Page)$)/
const FULL = ["blocks/Workspace", "blocks/Chat", "blocks/Voice", "blocks/Desk", "blocks/Support"]
/** Whether a story fills a whole window. */
export const isScreen = (of: string) => WHOLE.test(of) || FULL.includes(of)

/** What is really drawn in a demo, without the empty room its box takes: from where to where, in pixels. */
function inkOf(root: HTMLElement) {
  const box = root.getBoundingClientRect()
  let [l, r, t, b] = [Infinity, -Infinity, Infinity, -Infinity]
  let n = 0
  const walk = (el: Element, [cl, cr, ct, cb]: number[]) => {
    if (++n > 1500) return
    const css = getComputedStyle(el)
    if (css.visibility === "hidden" || css.position === "fixed" || css.display === "none") return
    const e = el.getBoundingClientRect()
    if (e.width <= 1 || e.height <= 1) { if (css.display !== "contents") return }
    const own = /^(svg|canvas|img|input|textarea|button|select|video|iframe)$/i.test(el.tagName)
    const painted = own || css.backgroundImage !== "none" || !/, 0\)$|transparent/.test(css.backgroundColor) || css.boxShadow !== "none" || (parseFloat(css.borderTopWidth) > 0 && css.borderTopStyle !== "none") || (parseFloat(css.borderBottomWidth) > 0 && css.borderBottomStyle !== "none")
    // What is cut off by a box round it is not seen.
    const take = (q: DOMRect) => { const [x1, x2, y1, y2] = [Math.max(q.left, cl), Math.min(q.right, cr), Math.max(q.top, ct), Math.min(q.bottom, cb)]; if (x2 - x1 > 1 && y2 - y1 > 1) [l, r, t, b] = [Math.min(l, x1), Math.max(r, x2), Math.min(t, y1), Math.max(b, y2)] }
    if (painted) take(e)
    if (own || (painted && css.overflow !== "visible")) return
    const clip = css.overflowX === "visible" ? [cl, cr, ct, cb] : [Math.max(cl, e.left), Math.min(cr, e.right), Math.max(ct, e.top), Math.min(cb, e.bottom)]
    for (const child of el.childNodes) {
      if (child instanceof Element) walk(child, clip)
      else if (child.textContent?.trim()) { const range = document.createRange(); range.selectNodeContents(child); take(range.getBoundingClientRect()) }
    }
  }
  walk(root, [-Infinity, Infinity, -Infinity, Infinity])
  return r > l ? { left: l - box.left, width: r - l, height: b - t, box: box.width } : null
}

/** Puts what is drawn in the middle, and brings small things nearer. Nothing moves once somebody has touched it. */
function useFrame(host: React.RefObject<HTMLDivElement | null>, room: React.RefObject<HTMLElement | null>, on: boolean, near: boolean, again: unknown[]) {
  React.useLayoutEffect(() => {
    const [el, view] = [host.current, room.current]
    if (!el || !view) return
    let touched = false
    const put = () => {
      el.style.zoom = "1"
      el.style.translate = "none"
      if (!on) return
      let ink = inkOf(el)
      if (!ink) return
      const [w, h] = [view.clientWidth, 400]
      // Small things come a little nearer.
      const zoom = !near ? 1 : Math.max(1, Math.min(1.3, (w * 0.6) / ink.width, (h * 0.5) / ink.height))
      const scaled = Math.abs(zoom - 1) > 0.04
      if (scaled) {
        el.style.zoom = zoom.toFixed(2)
        ink = inkOf(el) ?? ink
      }
      // Something wide needs no pattern beside it.
      view.toggleAttribute("data-filled", ink.width > w * 0.74)
      const off = (ink.box - ink.width) / 2 - ink.left
      if (Math.abs(off) > 2) el.style.translate = `${(off / (scaled ? zoom : 1)).toFixed(1)}px`
    }
    put()
    const later = [80, 420].map((ms) => setTimeout(() => touched || put(), ms))
    // From the first touch on, the part keeps its top where it is. What opens then opens downwards, and the row that was pressed stays under the finger.
    const sheet = el.parentElement!
    const touch = () => {
      if (!touched) (sheet.style.paddingTop = `${el.getBoundingClientRect().top - sheet.getBoundingClientRect().top}px`, sheet.style.alignContent = "start")
      touched = true
    }
    el.addEventListener("pointerdown", touch)
    el.addEventListener("keydown", touch)
    let width = view.clientWidth
    const watch = new ResizeObserver(() => { if (Math.abs(view.clientWidth - width) > 4) ((width = view.clientWidth), put()) })
    watch.observe(view)
    return () => (later.forEach(clearTimeout), watch.disconnect(), sheet.style.removeProperty("padding-top"), sheet.style.removeProperty("align-content"), el.removeEventListener("pointerdown", touch), el.removeEventListener("keydown", touch))
  }, again) // eslint-disable-line react-hooks/exhaustive-deps
}

/** A whole screen. It gets the layout of a real window, and is drawn a little smaller where there is less room than that. The bar says when there is more below. */
function Screen({ label, whole, rtl, device, children }: { label: string; whole: boolean; rtl: boolean; device: Device; children: React.ReactNode }) {
  const wide = useWide()
  const frame = React.useRef<HTMLDivElement>(null)
  const [room, setRoom] = React.useState(0)
  const [pulled, setPulled] = React.useState(false)
  React.useLayoutEffect(() => {
    if (!frame.current) return
    setRoom(frame.current.clientWidth)
    const watch = new ResizeObserver(([e]) => setRoom(Math.round(e.contentRect.width)))
    watch.observe(frame.current)
    return () => watch.disconnect()
  }, [])
  React.useEffect(() => setPulled(false), [device])
  // A chosen width is a real width. Only the desk itself is drawn smaller, where there is less room than a desk needs.
  const scale = device !== "desktop" || pulled || room < 680 || room > 1000 ? 1 : Math.max(0.72, room / 1040)
  // On a small screen the page itself scrolls, so nothing is cut off at all.
  const flows = whole && !wide
  const high = flows ? "46rem" : `calc(100cqh / ${scale})`
  const screen = <div data-stage="" dir={rtl ? "rtl" : "ltr"} style={{ zoom: scale === 1 ? undefined : scale, "--screen": high, "--press": `${24.4 / scale}px`, ...(whole ? { minHeight: high } : { height: high }) } as object} className={cn("min-w-0 bg-background", scale < 1 && SMALL, "[contain:layout] [&_.h-dvh]:h-(--screen) [&_.min-h-dvh]:min-h-(--screen)", whole ? "grid grid-cols-[minmax(0,1fr)]" : "overflow-hidden")}>{children}</div>
  if (!wide) return <div ref={frame} className={cn(flows ? "[container-type:inline-size]" : "h-[46rem] [container-type:size]")}>{screen}</div>
  // A narrow screen stands in the middle. Its line can still be pulled, as far as there is room.
  const width = device === "desktop" ? room : Math.min(room, device === "tablet" ? 768 : 375)
  const before = Math.round((room - width) / 2)
  const share = (width / Math.max(1, room - before)) * 100
  return (
    <div ref={frame} className="h-[clamp(32rem,calc(100dvh-11rem),54rem)] bg-muted">
      {room > 0 && (
        <div className="h-full" style={{ paddingInlineStart: before }}><Resizable key={`${device}${room}`} label="Width of the screen" defaultSize={share} min={Math.min(60, (320 / Math.max(1, room - before)) * 100)} max={100} onSizeChange={(n) => setPulled(n < 99)} className="[&>div:first-child]:overflow-hidden">
          <div className="h-full [container-type:size]">{whole ? <ScrollArea label={label} hints={false} className="h-full">{screen}</ScrollArea> : screen}</div>
          <span />
        </Resizable></div>
      )}
    </div>
  )
}
/** In a small picture of a desk, a button still stays large enough to press. */
const SMALL = "[&_button:not([role]):not(p_*)]:min-h-(--press) [&_button:not([role]):not(p_*)]:min-w-(--press)"
/** Some values can't go together. Then the stage says so, and the next change tries again. */
function Mended({ play, children }: { play: Play; children: React.ReactNode }) {
  usePlay(play)
  // Made by hand, so that this one is never taken for the Boundary on show.
  return React.createElement(Boundary, { what: "this combination of props", resetKeys: [play.changes], children })
}

/** One part, live, in the middle of its own sheet of paper. */
export function Stage({ of, play, label, device, rtl, near = true, small }: { of: string; play: Play; label: string; device: Device; rtl: boolean; /** Small things come a little nearer. */ near?: boolean; /** One of several next to each other. */ small?: boolean }) {
  const room = React.useRef<HTMLDivElement>(null)
  const host = React.useRef<HTMLDivElement>(null)
  const full = isScreen(of)
  const phone = device === "phone"
  const demo = <PlayContext value={play}><Mended play={play}><Specimen of={of} /></Mended></PlayContext>
  useFrame(host, room, !full, near && !phone && !small, [of, rtl, phone, small, full])
  return (
    <DirectionProvider dir={rtl ? "rtl" : "ltr"}>
      {full ? <Screen label={label} whole={WHOLE.test(of)} rtl={rtl} device={device}>{demo}</Screen> : (
        <div ref={room} className={cn("group/room relative grid grid-cols-[minmax(0,1fr)] content-center overflow-x-clip", small ? "min-h-36 px-4 py-6" : "min-h-52 px-4 py-8 sm:min-h-72 sm:px-10 sm:py-10")}>
          {/* The paper of the table shows at the edges, never behind the part. */}
          {!small && <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(var(--input)_1px,transparent_1.2px)] [background-size:24px_24px] [mask-image:radial-gradient(closest-side,transparent_62%,#000)] transition-opacity duration-300 group-data-filled/room:opacity-0 forced-colors:hidden" />}
          <div ref={host} data-stage="" dir={rtl ? "rtl" : "ltr"} className={cn("relative mx-auto w-full max-w-5xl min-w-0", phone && "w-[375px] max-w-full border border-border bg-background p-5")}>{demo}</div>
        </div>
      )}
    </DirectionProvider>
  )
}
