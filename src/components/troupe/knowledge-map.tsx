"use client"

import * as React from "react"
import { chance } from "@/lib/troupe/art"
import { Button, focusRing } from "@/components/troupe/button"
import { cn } from "@/lib/utils"

export interface KnowledgeSource {
  id: string
  title: string
  /** What it belongs to. Sources of one topic lie together. */
  topic: string
  /** How much there is in it, from 0 to 1. */
  weight?: number
}
export interface KnowledgeMapProps extends Omit<React.ComponentProps<"figure">, "onSelect"> {
  /** Names the map: "What Nadia has read". */
  label: string
  /** Everything it has read. The same list always gives the same map. */
  sources: KnowledgeSource[]
  /** Those that went into the answer. The rest step back. */
  used?: string[]
  /** Makes every source a button, and is called with its id. */
  onSelect?: (id: string) => void
  /** Width divided by height. On a narrow page it is taller than that. */
  ratio?: number
}

/** Least distance between two sources, on a map 640 wide. */
const ROOM = 42

/** Everything an agent knows, as an archipelago. The sources of an answer light up and are joined by a line. */
export function KnowledgeMap({ label, sources, used = [], onSelect, ratio = 16 / 9, className, ...props }: KnowledgeMapProps) {
  const [over, setOver] = React.useState<string | null>(null)
  const topics = React.useMemo(() => [...new Set(sources.map((s) => s.topic))], [sources])
  // On a narrow page the map gets taller, so that its islands keep their distance.
  const box = React.useRef<HTMLDivElement>(null)
  const [narrow, setNarrow] = React.useState(false)
  React.useEffect(() => {
    const watch = new ResizeObserver(([e]) => setNarrow(e.contentRect.width < 480))
    watch.observe(box.current!)
    return () => watch.disconnect()
  }, [])
  const W = narrow ? 380 : 640
  const shape = narrow ? Math.min(ratio, 0.85) : ratio
  const H = W / shape
  // The same sources always lie in the same place: topics on an oval, their sources in a spiral round the middle of each.
  const placed = React.useMemo(() => {
    const spots: { source: KnowledgeSource; x: number; y: number; r: number }[] = []
    const middles = topics.map((t, i) => {
      const luck = chance(t)
      const a = (i / topics.length) * Math.PI * 2 - 2.3
      const alone = topics.length === 1
      const [cx, cy] = [W / 2 + (alone ? 0 : Math.cos(a) * W * 0.31), H / 2 + (alone ? 0 : Math.sin(a) * H * 0.27)]
      sources.filter((s) => s.topic === t).forEach((source, k) => {
        const turn = k * 2.4 + luck() * 0.3
        const far = 20 * Math.sqrt(k + 0.15)
        spots.push({ source, x: cx + Math.cos(turn) * far * 1.25, y: cy + Math.sin(turn) * far, r: 4 + (source.weight ?? 0.4) * 9 })
      })
      return { topic: t, x: cx, y: cy, r: 20 * Math.sqrt(sources.filter((s) => s.topic === t).length + 0.15) + 14 }
    })
    // Neighbours make room for each other, so that each one can be pressed on its own.
    for (let round = 0; round < 40; round++)
      for (const a of spots) for (const b of spots) {
        const [dx, dy] = [b.x - a.x, b.y - a.y]
        const far = Math.hypot(dx, dy) || 1
        if (a === b || far >= ROOM) continue
        const push = (ROOM - far) / 2 / far
        a.x -= dx * push; a.y -= dy * push; b.x += dx * push; b.y += dy * push
      }
    return { spots, middles }
  }, [sources, topics, W, H])
  const lit = used.map((u) => placed.spots.find((p) => p.source.id === u)).filter((p) => !!p)
  const on = placed.spots.find((p) => p.source.id === over)
  return (
    <figure data-slot="knowledge-map" className={cn("@container min-w-0 text-sm", className)} {...props}>
      <figcaption className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4"><span className="font-medium">{label}</span><span className="text-quiet tabular-nums">{sources.length} sources{used.length > 0 && `, ${lit.length} used here`}</span></figcaption>
      <div ref={box} className="relative border border-border" style={{ aspectRatio: shape }}>
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden className="absolute inset-0 size-full">
          {placed.middles.map((m) => [0, 13, 28].map((k) => <ellipse key={`${m.topic}${k}`} cx={m.x} cy={m.y} rx={(m.r + k) * 1.25} ry={m.r + k} fill="none" stroke="var(--border)" strokeDasharray={k ? "3 4" : undefined} />))}
          {lit.length > 1 && <path pathLength={1} key={used.join()} className="tp-trace" d={`M${lit.map((p) => `${p.x} ${p.y}`).join("L")}`} fill="none" stroke="var(--agent-ink)" strokeWidth="1.5" strokeLinejoin="round" />}
          {placed.spots.map((p) => { const yes = !used.length || used.includes(p.source.id); const size = p.r * (p.source.id === over ? 1.35 : 1); return <rect key={p.source.id} x={p.x - size / 2} y={p.y - size / 2} width={size} height={size} fill={yes ? "var(--agent-ink)" : "var(--background)"} stroke={yes ? "var(--background)" : "var(--quiet)"} strokeWidth={yes ? 2 : 1} paintOrder="stroke" className="transition-colors" /> })}
        </svg>
        {placed.middles.map((m) => <span key={m.topic} aria-hidden className="pointer-events-none absolute -translate-x-1/2 bg-background/85 px-1.5 text-[13px] font-medium whitespace-nowrap" style={{ left: `${(m.x / W) * 100}%`, top: `calc(${((m.y - m.r) / H) * 100}% - 1.6rem)` }}>{m.topic}</span>)}
        <ul aria-label="Sources">
          {placed.spots.map(({ source: s, x, y }) => {
            const at = { left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }
            const name = `${s.title}, ${s.topic}${used.includes(s.id) ? ", used here" : ""}`
            const point = { onPointerEnter: () => setOver(s.id), onPointerLeave: () => setOver(null) }
            return <li key={s.id}>{onSelect ? <Button variant="bare" aria-label={name} style={at} className={cn("absolute size-6 -translate-1/2 rounded-sm", focusRing)} {...point} onFocus={() => setOver(s.id)} onBlur={() => setOver(null)} onClick={() => onSelect(s.id)} /> : <span style={at} className="absolute size-6 -translate-1/2" {...point}><span className="sr-only">{name}</span></span>}</li>
          })}
        </ul>
        {on && <span aria-hidden className={cn("pointer-events-none absolute z-10 mt-3.5 max-w-56 truncate rounded-md bg-primary px-2.5 py-1 text-[13px] text-primary-foreground", on.x > W * 0.7 ? "-translate-x-full" : on.x > W * 0.3 && "-translate-x-1/2")} style={{ left: `${(on.x / W) * 100}%`, top: `${(on.y / H) * 100}%` }}>{on.source.title}</span>}
      </div>
    </figure>
  )
}
