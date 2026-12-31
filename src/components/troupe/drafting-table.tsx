"use client"

import * as React from "react"
import { Maximize, Minus, Plus } from "lucide-react"
import { isStill } from "@/hooks/troupe/use-steps"
import { IconButton } from "@/components/troupe/icon-button"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { Skeleton } from "@/components/troupe/skeleton"
import { cn } from "@/lib/utils"

export interface Board {
  id: string
  title: string
  /** Where it stands on the table and how large it is, in pixels at 100%. */
  x: number
  y: number
  width: number
  height: number
  content: React.ReactNode
  /** Shown at the end of the title line, such as a link. */
  action?: React.ReactNode
  /** No frame and no title line, for boards that draw their own. */
  bare?: boolean
}
export interface DraftingTableProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Names the table. */
  label: string
  boards: Board[]
  /** Larger parts of the table that can be flown to by their id, such as a group of boards. */
  areas?: { id: string; x: number; y: number; width: number; height: number }[]
  /** Size of the table, in pixels at 100%. */
  width: number
  height: number
  /** The board to look at. When it changes, the view flies there. null shows the whole table. */
  value: string | null
  onValueChange?: (id: string | null) => void
  /** Drawn under the boards: streets, names, a site plan. */
  ground?: React.ReactNode
  /** Starts with the whole table in view, then flies to the first board. */
  intro?: boolean
  /** Rulers along the upper and left edge. */
  rulers?: boolean
  /** A small map in the corner. */
  map?: boolean
  /** Space kept free at the lower edge, for a bar that floats over the table. */
  inset?: number
  /** Space kept free at the upper edge. */
  insetTop?: number
  /** Below this width the boards stand under each other, as on a page. */
  stackBelow?: number
  /** Called with the zoom while it changes. */
  onZoomChange?: (zoom: number) => void
}
interface View { x: number; y: number; z: number }
const EDGE = 260
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

/**
 * A large table with live boards on it. Scroll to move, hold Ctrl and scroll to zoom, drag the ground, or let it fly to a board.
 * It moves by real scrolling, so touch, arrow keys, the Tab key and scrollbars work without extra code.
 */
export function DraftingTable({ label, boards, areas, width, height, value, onValueChange, ground, intro, rulers = true, map = true, inset = 0, insetTop = 0, stackBelow = 760, onZoomChange, className, ...props }: DraftingTableProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const pane = React.useRef<HTMLDivElement>(null)
  const sizer = React.useRef<HTMLDivElement>(null)
  const world = React.useRef<HTMLDivElement>(null)
  const ruler = React.useRef<HTMLCanvasElement>(null)
  const window_ = React.useRef<HTMLSpanElement>(null)
  const zoom = React.useRef(1)
  /** Free space round a table that is smaller than the view. */
  const room = React.useRef({ x: 0, y: 0 })
  const [shown, setShown] = React.useState(1)
  const [stack, setStack] = React.useState<boolean | null>(null)
  const [wide, setWide] = React.useState(0)
  const flight = React.useRef(0)
  const [seen, setSeen] = React.useState<ReadonlySet<string>>(() => new Set(value ? [value] : []))
  const [W, H] = [width + EDGE * 2, height + EDGE * 2]
  const report = React.useRef(onZoomChange)
  report.current = onZoomChange

  /** The rulers and the little map follow the view without a render of their own. */
  const draw = React.useCallback(() => {
    const el = pane.current
    if (!el) return
    const z = zoom.current
    const [ox, oy] = [room.current.x, room.current.y]
    if (window_.current) Object.assign(window_.current.style, { left: `${Math.max(0, ((el.scrollLeft - ox) / z / W) * 100)}%`, top: `${Math.max(0, ((el.scrollTop - oy) / z / H) * 100)}%`, width: `${Math.min(100, (el.clientWidth / z / W) * 100)}%`, height: `${Math.min(100, (el.clientHeight / z / H) * 100)}%` })
    const c = ruler.current
    const g = c?.getContext("2d")
    if (!c || !g) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const [w, h] = [el.clientWidth, el.clientHeight]
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) Object.assign(c, { width: Math.round(w * dpr), height: Math.round(h * dpr) })
    const css = getComputedStyle(c)
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, w, h)
    g.fillStyle = css.getPropertyValue("--background")
    g.fillRect(0, 0, w, 20)
    g.fillRect(0, 0, 20, h)
    g.fillStyle = css.color
    g.font = `10px ${css.fontFamily}`
    const big = [100, 200, 500, 1000].find((s) => s * z >= 70) ?? 2000
    const line = (a: number, b: number, cw: number, ch: number) => g.fillRect(Math.round(a), Math.round(b), cw, ch)
    for (let i = Math.floor((el.scrollLeft - ox) / z / (big / 10)); (i * big * z) / 10 + ox - el.scrollLeft < w; i++) {
      const at = (i * big * z) / 10 + ox - el.scrollLeft
      if (at < 20) continue
      const major = i % 10 === 0
      line(at, major ? 6 : 15, 1, major ? 14 : 5)
      if (major) g.fillText(String((i * big) / 10 - EDGE), at + 4, 12)
    }
    for (let i = Math.floor((el.scrollTop - oy) / z / (big / 10)); (i * big * z) / 10 + oy - el.scrollTop < h; i++) {
      const at = (i * big * z) / 10 + oy - el.scrollTop
      if (at < 20) continue
      const major = i % 10 === 0
      line(major ? 6 : 15, at, major ? 14 : 5, 1)
      if (!major) continue
      g.save()
      g.translate(12, at + 4)
      g.rotate(Math.PI / 2)
      g.fillText(String((i * big) / 10 - EDGE), 0, 0)
      g.restore()
    }
    g.fillStyle = css.getPropertyValue("--border")
    g.fillRect(20, 20, w, 1)
    g.fillRect(20, 20, 1, h)
  }, [W, H])

  const set = React.useCallback((z: number) => {
    zoom.current = z
    const el = pane.current!
    // A table smaller than the view stands in the middle of it.
    const [w, h] = [Math.max(W * z, el.clientWidth), Math.max(H * z + inset + insetTop, el.clientHeight)]
    room.current = { x: (w - W * z) / 2, y: (h - inset + insetTop - H * z) / 2 }
    Object.assign(sizer.current!.style, { width: `${w}px`, height: `${h}px` })
    world.current!.style.transform = `translate(${room.current.x}px, ${room.current.y}px) scale(${z})`
  }, [W, H, inset, insetTop])
  const limits = React.useCallback(() => {
    const el = pane.current!
    return [Math.min(el.clientWidth / W, (el.clientHeight - inset - insetTop) / H), 2] as const
  }, [W, H, inset, insetTop])
  /** Puts a point of the table in the middle of the view. */
  const look = React.useCallback((v: View) => {
    const el = pane.current!
    set(v.z)
    el.scrollTo({ left: v.x * v.z + room.current.x - el.clientWidth / 2, top: v.y * v.z + room.current.y - (el.clientHeight - inset + insetTop) / 2, behavior: "instant" })
    draw()
  }, [set, draw, inset, insetTop])
  const now = React.useCallback((): View => {
    const el = pane.current!
    return { x: (el.scrollLeft - room.current.x + el.clientWidth / 2) / zoom.current, y: (el.scrollTop - room.current.y + (el.clientHeight - inset + insetTop) / 2) / zoom.current, z: zoom.current }
  }, [inset, insetTop])
  const target = React.useCallback((id: string | null): View => {
    const el = pane.current!
    const b = boards.find((x) => x.id === id) ?? areas?.find((x) => x.id === id)
    if (!b) return { x: W / 2, y: H / 2, z: limits()[0] }
    const z = Math.min(1, (el.clientWidth - (el.clientWidth > 1000 ? 232 : 88)) / b.width, (el.clientHeight - inset - insetTop - 104) / b.height)
    return { x: b.x + EDGE + b.width / 2, y: b.y + EDGE + b.height / 2 - 6 / z, z: Math.max(limits()[0], z) }
  }, [boards, areas, W, H, inset, insetTop, limits])
  const settle = React.useCallback(() => (setShown(zoom.current), report.current?.(zoom.current)), [])
  const fly = React.useCallback((to: View, ms?: number) => {
    cancelAnimationFrame(flight.current)
    const from = now()
    const far = Math.hypot(to.x - from.x, to.y - from.y)
    if (isStill() || (far < 4 && Math.abs(to.z - from.z) < 0.002)) return (look(to), settle())
    const el = pane.current!
    // Long flights rise first, so that people see where they are going.
    const screens = (far * Math.min(from.z, to.z)) / el.clientWidth
    const lift = Math.min(0.62, Math.max(0, screens - 0.6) * 0.3)
    const time = ms ?? Math.min(1500, 480 + screens * 260)
    const start = performance.now()
    world.current!.style.willChange = "transform"
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / time)
      const e = ease(p)
      const z = Math.exp(Math.log(from.z) + (Math.log(to.z) - Math.log(from.z)) * e) * (1 - lift * Math.sin(Math.PI * p) ** 2)
      look({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, z: Math.max(limits()[0], z) })
      if (p < 1) flight.current = requestAnimationFrame(step)
      else {
        world.current!.style.willChange = ""
        settle()
      }
    }
    flight.current = requestAnimationFrame(step)
  }, [look, now, limits, settle])

  React.useLayoutEffect(() => {
    const watch = new ResizeObserver(([e]) => (setStack(e.contentRect.width < stackBelow), setWide(e.contentRect.width)))
    watch.observe(root.current!)
    return () => watch.disconnect()
  }, [stackBelow])

  // First view, and every change of board after that.
  const started = React.useRef(false)
  React.useLayoutEffect(() => {
    if (stack === null) return
    if (stack) {
      started.current = false
      return
    }
    if (started.current) return fly(target(value))
    started.current = true
    if (!intro || isStill()) return (look(target(value)), settle())
    look(target(null))
    settle()
    const t = setTimeout(() => fly(target(value), 1700), 650)
    return () => clearTimeout(t)
    // Boards may be new objects on every render. Only another board, or another layout, should move the view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, stack])
  React.useEffect(() => () => cancelAnimationFrame(flight.current), [])

  React.useEffect(() => {
    const el = pane.current
    if (!el || stack) return
    const stop = () => cancelAnimationFrame(flight.current)
    const wheel = (e: WheelEvent) => {
      stop()
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const box = el.getBoundingClientRect()
      const [px, py] = [e.clientX - box.left, e.clientY - box.top]
      const was = zoom.current
      const [lo, hi] = limits()
      const z = Math.min(hi, Math.max(lo, was * Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) / 220)))
      const [x, y] = [(el.scrollLeft - room.current.x + px) / was, (el.scrollTop - room.current.y + py) / was]
      set(z)
      el.scrollTo({ left: x * z + room.current.x - px, top: y * z + room.current.y - py, behavior: "instant" })
      draw()
      settle()
    }
    el.addEventListener("wheel", wheel, { passive: false })
    el.addEventListener("touchstart", stop, { passive: true })
    const size = new ResizeObserver(draw)
    size.observe(el)
    const theme = new MutationObserver(() => requestAnimationFrame(draw))
    theme.observe(document.documentElement, { attributeFilter: ["class", "data-theme"] })
    return () => {
      el.removeEventListener("wheel", wheel)
      el.removeEventListener("touchstart", stop)
      size.disconnect()
      theme.disconnect()
    }
  }, [stack, set, draw, limits, settle])

  // A board comes to life when it first comes near the view, and stays.
  React.useEffect(() => {
    if (stack === null) return
    const io = new IntersectionObserver((entries) => {
      const near = entries.filter((e) => e.isIntersecting).map((e) => (e.target as HTMLElement).dataset.board!)
      if (near.length) setSeen((s) => (near.every((n) => s.has(n)) ? s : new Set([...s, ...near])))
    }, { root: stack ? null : pane.current, rootMargin: "240px" })
    root.current!.querySelectorAll("[data-board]").forEach((b) => io.observe(b))
    return () => io.disconnect()
  }, [stack, boards.length])

  // Where a floating bar and this one would meet, this one moves up.
  const raised = inset > 0 && wide < 1320
  const drag = React.useRef<{ x: number; y: number; left: number; top: number } | null>(null)
  const by = (f: number) => {
    const v = now()
    const [lo, hi] = limits()
    fly({ ...v, z: Math.min(hi, Math.max(lo, v.z * f)) }, 220)
  }
  const board = (b: Board) => {
    // Beside the board people look at, or from far away, nobody can hit a button on a board. A press means: take me there.
    const away = !stack && shown < (value === b.id ? 0.4 : 0.72)
    return (
    <section key={b.id} data-board={b.id} aria-label={b.title} data-current={value === b.id || undefined} className={cn("group/board min-w-0", stack ? "grid gap-2" : "absolute", away && "tp-aim cursor-zoom-in [&_*]:cursor-zoom-in!")}
      onClickCapture={(e) => away && onValueChange && e.detail > 0 && (e.preventDefault(), e.stopPropagation(), onValueChange(b.id))} style={stack ? undefined : { left: b.x + EDGE, top: b.y + EDGE, width: b.width, height: b.height }}>
      {!b.bare && (
        <div className={cn("flex min-h-7 items-end justify-between gap-3 text-sm", !stack && "absolute inset-x-0 bottom-full origin-bottom-left pb-1.5")}>
          <h2 className="min-w-0 truncate font-medium text-quiet group-data-current/board:text-foreground">{b.title}</h2>
          {b.action}
        </div>
      )}
      <div className={cn("min-w-0", !b.bare && "border border-border bg-background", !b.bare && value === b.id && !stack && "tp-frame [--tp-frame:var(--ring)]", stack ? !b.bare && "overflow-hidden" : "h-full")} style={stack && !seen.has(b.id) ? { minHeight: Math.min(b.height, 480) } : undefined}>
        <div data-board-content="" inert={away} className={cn(!stack && "h-full overflow-hidden")}>{seen.has(b.id) ? b.content : <div className="grid h-full content-center gap-3 p-8"><Skeleton className="w-1/2" /><Skeleton className="w-2/3" /></div>}</div>
      </div>
    </section>
    )
  }
  if (stack) return <div ref={root} role="region" aria-label={label} data-slot="drafting-table" className={cn("grid grid-cols-[minmax(0,1fr)] gap-10", className)} {...props}>{boards.map(board)}</div>
  return (
    <div ref={root} role="region" aria-label={label} data-slot="drafting-table" className={cn("relative isolate overflow-hidden bg-muted", className)} {...props}>
      <ScrollArea
        dir="ltr" label={`${label}, surface`} orientation="both" hints={false} keepFocusable viewportRef={pane} onScroll={draw} className="size-full" viewportClassName="overscroll-x-none"
        onKeyDown={(e) => {
          if (e.target !== pane.current || e.ctrlKey || e.metaKey || e.altKey) return
          const act = { "+": () => by(1.4), "=": () => by(1.4), "-": () => by(1 / 1.4), "0": () => (onValueChange?.(null), value === null && fly(target(null))) }[e.key]
          if (act) (e.preventDefault(), act())
        }}
        onPointerDown={(e) => {
          const on = e.target as HTMLElement
          if (e.pointerType !== "mouse" || !(e.button === 1 || (e.button === 0 && on.closest("[data-ground]")))) return
          e.preventDefault()
          cancelAnimationFrame(flight.current)
          drag.current = { x: e.clientX, y: e.clientY, left: pane.current!.scrollLeft, top: pane.current!.scrollTop }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => drag.current && pane.current!.scrollTo({ left: drag.current.left - e.clientX + drag.current.x, top: drag.current.top - e.clientY + drag.current.y, behavior: "instant" })}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <div ref={sizer} className="relative overflow-hidden" style={{ width: W, height: H }}>
          <div ref={world} className="absolute top-0 left-0 origin-top-left" style={{ width: W, height: H }}>
            <div data-ground="" aria-hidden className="absolute inset-0 cursor-grab bg-[radial-gradient(var(--input)_1px,transparent_1.4px)] [background-size:40px_40px] active:cursor-grabbing [&_*]:pointer-events-none"><div className="absolute" style={{ left: EDGE, top: EDGE, width, height }}>{ground}</div></div>
            {boards.map(board)}
          </div>
        </div>
      </ScrollArea>
      {rulers && <canvas ref={ruler} aria-hidden className="pointer-events-none absolute inset-0 z-3 size-full text-quiet [clip-path:polygon(0_0,100%_0,100%_21px,21px_21px,21px_100%,0_100%)]" />}
      <div role="group" aria-label="View" className="absolute end-5 z-4 grid gap-1 border border-border bg-background p-1" style={{ bottom: raised ? inset + 16 : 20 }}>
        {map && wide > 640 && (!inset || wide >= 1160) && (
          <div aria-hidden className="relative mb-0.5 w-40 cursor-pointer overflow-hidden bg-muted" style={{ aspectRatio: `${W} / ${H}` }} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); fly({ x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H, z: Math.max(zoom.current, 0.4) }) }}>
            {boards.map((b) => <span key={b.id} className={cn("absolute", value === b.id ? "bg-ring" : "bg-input")} style={{ left: `${((b.x + EDGE) / W) * 100}%`, top: `${((b.y + EDGE) / H) * 100}%`, width: `${(b.width / W) * 100}%`, height: `${(b.height / H) * 100}%` }} />)}
            <span ref={window_} className="absolute border border-foreground" />
          </div>
        )}
        <div className="flex items-center justify-between">
          <IconButton label="Zoom out" shortcut="-" side="top" onClick={() => by(1 / 1.4)}><Minus /></IconButton>
          <span className="w-11 text-center text-[13px] tabular-nums">{Math.round(shown * 100)}%</span>
          <IconButton label="Zoom in" shortcut="+" side="top" onClick={() => by(1.4)}><Plus /></IconButton>
          <IconButton label="Show everything" shortcut="0" side="top" onClick={() => (onValueChange?.(null), fly(target(null)))}><Maximize /></IconButton>
        </div>
      </div>
    </div>
  )
}
