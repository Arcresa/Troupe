"use client"

import * as React from "react"
import type { AgentState } from "@/lib/troupe/agent"
import { Button, focusRing } from "@/components/troupe/button"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { StateMark } from "@/components/troupe/state-mark"
import { cn } from "@/lib/utils"

export interface FlowNode {
  id: string
  title: string
  /** What it does, in a few words. */
  note?: string
  x: number
  y: number
  state?: AgentState
  /** At the start of the box: an avatar or an icon. */
  media?: React.ReactNode
  content?: React.ReactNode
}
export interface FlowEdge {
  from: string
  to: string
  /** When this way is taken: "If it is too tall". */
  label?: string
  /** Work is going along it right now. */
  live?: boolean
}
export interface FlowProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  /** Names the drawing: "How a sheet is checked". */
  label: string
  nodes: FlowNode[]
  edges: FlowEdge[]
  value?: string | null
  onValueChange?: (id: string) => void
  /** Lets boxes be moved, by hand or with the arrow keys. Called with the new place. */
  onNodeMove?: (id: string, x: number, y: number) => void
  /** Draws it smaller where there is little room, so that all of it is seen. Never below 60 percent. */
  fit?: boolean
}
const [W, H, GRID] = [208, 76, 8]
/** Steps and the ways between them. Boxes can be moved by hand or with the arrow keys, and lines march where work is going on. Reads as a list for those who can't see it. */
export function Flow({ label, nodes, edges, value, onValueChange, onNodeMove, fit, className, ...props }: FlowProps) {
  const room = React.useRef<HTMLDivElement>(null)
  const [wide, setWide] = React.useState(0)
  React.useEffect(() => {
    if (!fit || !room.current) return
    const see = new ResizeObserver(([e]) => setWide(Math.round(e.contentRect.width)))
    see.observe(room.current)
    return () => see.disconnect()
  }, [fit])
  const drag = React.useRef<{ id: string; dx: number; dy: number; moved: boolean } | null>(null)
  const [tall, setTall] = React.useState<Record<string, number>>({})
  const watch = React.useRef<ResizeObserver>(undefined)
  React.useEffect(() => () => watch.current?.disconnect(), [])
  const measure = React.useCallback((el: HTMLElement | null) => {
    if (!el) return
    watch.current ??= new ResizeObserver((all) => setTall((t) => all.reduce((o, e) => { const id = (e.target as HTMLElement).dataset.node!; const h = (e.target as HTMLElement).offsetHeight; return o[id] === h ? o : { ...o, [id]: h } }, t)))
    watch.current.observe(el)
  }, [])
  const by = new Map(nodes.map((n) => [n.id, n]))
  const high = (id: string) => tall[id] ?? H
  const [w, h] = [Math.max(...nodes.map((n) => n.x + W), 200) + 48, Math.max(...nodes.map((n) => n.y + high(n.id)), 120) + 48]
  const scale = fit && wide ? Math.max(0.6, Math.min(1, wide / w)) : 1
  /** Where the pointer is on the drawing, however large the drawing is shown. */
  const spot = (e: React.PointerEvent<HTMLElement>) => { const r = (e.currentTarget.offsetParent as HTMLElement).getBoundingClientRect(); const k = r.width / w || 1; return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k } }
  const snap = (n: number) => Math.max(0, Math.round(n / GRID) * GRID)
  const marker = React.useId()
  return (
    <div ref={room} data-slot="flow" className={cn("relative min-w-0 overflow-hidden border border-border bg-muted", className)} {...props}>
      <ScrollArea dir="ltr" label={label} orientation="both" className="size-full max-h-[inherit] [--scroll-edge:var(--muted)]">
        <div className="relative bg-[radial-gradient(var(--input)_1px,transparent_1.2px)] [background-position:-1px_-1px] [background-size:24px_24px]" style={{ width: w, height: h, zoom: scale === 1 ? undefined : scale }}>
          <svg width={w} height={h} aria-hidden className="absolute inset-0 text-quiet" fill="none">
            <defs><marker id={marker} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L8 4L0 8Z" fill="context-stroke" /></marker></defs>
            {edges.map((e) => {
              const [a, b] = [by.get(e.from), by.get(e.to)]
              if (!a || !b) return null
              // Out of the side that faces the other box, with square turns, as a draughtsman would.
              const down = b.y >= a.y + high(a.id) + 16
              const [x1, y1, x2, y2] = down ? [a.x + W / 2, a.y + high(a.id), b.x + W / 2, b.y] : b.x >= a.x + W ? [a.x + W, a.y + high(a.id) / 2, b.x, b.y + high(b.id) / 2] : [a.x, a.y + high(a.id) / 2, b.x + W, b.y + high(b.id) / 2]
              const d = down ? `M${x1} ${y1}V${(y1 + y2) / 2}H${x2}V${y2 - 2}` : `M${x1} ${y1}H${(x1 + x2) / 2}V${y2}H${x2 + (x2 > x1 ? -2 : 2)}`
              const [mx, my] = down ? [(x1 + x2) / 2, (y1 + y2) / 2] : [(x1 + x2) / 2, (y1 + y2) / 2]
              return <g key={`${e.from}${e.to}`} className={e.live ? "text-ring" : undefined}><path d={d} stroke="currentColor" strokeWidth={e.live ? 2 : 1.25} markerEnd={`url(#${marker})`} strokeDasharray={e.live ? "6 4" : undefined} className={e.live ? "tp-flow" : undefined} />{e.label && <foreignObject x={mx - 80} y={my - 12} width="160" height="24"><div className="grid h-full place-items-center"><span className="max-w-full truncate bg-muted px-1.5 text-[12px] text-foreground">{e.label}</span></div></foreignObject>}</g>
            })}
          </svg>
          <ol role="list" aria-label={label}>
            {nodes.map((n) => {
              const next = edges.filter((e) => e.from === n.id && by.has(e.to))
              return (
                <li key={n.id}>
                  <div
                    ref={measure} data-node={n.id} style={{ left: n.x, top: n.y, width: W }}
                    className={cn("absolute rounded-lg border bg-background text-sm", n.id === value ? "tp-frame border-transparent [--tp-frame:var(--ring)]" : "border-input/80", n.state === "working" && "tp-live")}
                    onPointerDown={(e) => { if (!onNodeMove || e.button !== 0 || (e.target as HTMLElement).closest("a, input, [data-no-drag]")) return; const at = spot(e); drag.current = { id: n.id, dx: at.x - n.x, dy: at.y - n.y, moved: false }; e.currentTarget.setPointerCapture(e.pointerId) }}
                    onPointerMove={(e) => { const d = drag.current; if (d?.id !== n.id) return; const at = spot(e); const [x, y] = [snap(at.x - d.dx), snap(at.y - d.dy)]; if (x !== n.x || y !== n.y) ((d.moved = true), onNodeMove!(n.id, x, y)) }}
                    onPointerUp={() => { if (drag.current?.id === n.id && !drag.current.moved) onValueChange?.(n.id); drag.current = null }}
                  >
                    <Button variant="bare"
                      type="button" aria-pressed={onValueChange ? n.id === value : undefined} onClick={(e) => (e.detail === 0 || !onNodeMove) && onValueChange?.(n.id)}
                      onKeyDown={(e) => { const m = { ArrowLeft: [-GRID, 0], ArrowRight: [GRID, 0], ArrowUp: [0, -GRID], ArrowDown: [0, GRID] }[e.key]; if (m && onNodeMove) (e.preventDefault(), onNodeMove(n.id, snap(n.x + m[0] * (e.shiftKey ? 5 : 1)), snap(n.y + m[1] * (e.shiftKey ? 5 : 1)))) }}
                      className={cn("flex w-full min-w-0 items-center gap-2.5 rounded-lg p-3 text-start", onNodeMove && "cursor-grab active:cursor-grabbing", focusRing)}
                    >
                      {n.media}
                      <span className="grid min-w-0 flex-1"><span className="font-medium wrap-anywhere">{n.title}</span>{n.note && <span className="text-[13px] wrap-anywhere text-quiet">{n.note}</span>}<span className="sr-only">{next.length ? `. Then ${next.map((e) => `${by.get(e.to)!.title}${e.label ? `, ${e.label}` : ""}`).join("; or ")}` : ". The end"}</span></span>
                      {n.state && <StateMark state={n.state} size={14} />}
                    </Button>
                    {n.content && <div className="border-t border-border p-3">{n.content}</div>}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </ScrollArea>
    </div>
  )
}
