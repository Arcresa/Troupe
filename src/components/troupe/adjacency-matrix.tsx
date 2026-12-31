"use client"

import * as React from "react"
import { announce, useAnnounce } from "@/hooks/troupe/use-announce"
import { ScrollRegion } from "@/components/troupe/scroll-region"
import { cn } from "@/lib/utils"

export type Closeness = "must" | "good" | "none" | "apart"
export interface AdjacencyLink { a: string; b: string; want: Closeness; /** Whether the current plan does this. */ met?: boolean }
export interface AdjacencyMatrixProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  label?: string
  rooms: { id: string; name: string }[]
  links: AdjacencyLink[]
  /** Makes the cells editable. */
  onLinkChange?: (a: string, b: string, want: Closeness) => void
}
const ORDER: Closeness[] = ["none", "good", "must", "apart"]
const WORD: Record<Closeness, string> = { must: "must be next to", good: "good to have near", none: "no matter", apart: "keep apart from" }
const KEY: Record<Closeness, string> = { must: "Must be next to each other", good: "Good to have near", none: "Does not matter", apart: "Keep apart" }
function Mark({ want, met }: { want: Closeness; met?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className="size-5" aria-hidden>
      {want === "must" ? <rect x="4" y="4" width="12" height="12" fill="currentColor" /> : want === "good" ? <rect x="5" y="5" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2" /> : want === "apart" ? <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2.4" /> : <rect x="9" y="9" width="2" height="2" fill="currentColor" />}
      {met === false && <path d="M0 0h7L0 7Z" className="fill-destructive" />}
    </svg>
  )
}
/** Which rooms belong together. Walk through it with the arrow keys and press Enter to change a pair. */
export function AdjacencyMatrix({ label = "Which rooms belong together", rooms, links, onLinkChange, className, ...props }: AdjacencyMatrixProps) {
  useAnnounce()
  const [at, setAt] = React.useState<[number, number]>([1, 0])
  const [over, setOver] = React.useState<[number, number] | null>(null)
  const grid = React.useRef<HTMLTableElement>(null)
  const link = (a: string, b: string) => links.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a))
  const change = (r: number, c: number) => {
    const [a, b] = [rooms[r], rooms[c]]
    const next = ORDER[(ORDER.indexOf(link(a.id, b.id)?.want ?? "none") + 1) % ORDER.length]
    onLinkChange?.(a.id, b.id, next)
    announce(`${a.name} and ${b.name}: ${KEY[next].toLowerCase()}`)
  }
  const go = (r: number, c: number) => {
    const row = Math.min(rooms.length - 1, Math.max(1, r))
    const col = Math.min(row - 1, Math.max(0, c))
    setAt([row, col])
    grid.current?.querySelector<HTMLElement>(`[data-at="${row}-${col}"]`)?.focus()
  }
  const broken = links.filter((l) => l.met === false).length
  if (rooms.length < 2) return <p className={cn("text-sm text-quiet", className)}>Add at least two rooms to compare them.</p>
  return (
    <div data-slot="adjacency-matrix" className={cn("grid min-w-0 gap-4 text-sm", className)} {...props}>
      <ScrollRegion label={`${label}, table`} className="pb-1">
        <table ref={grid} role="grid" aria-label={label} className="border-separate border-spacing-0" onPointerLeave={() => setOver(null)}
          onKeyDown={(e) => {
            const [r, c] = at
            const rtl = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1
            const to = ({ ArrowDown: [r + 1, c], ArrowUp: [Math.max(r - 1, c + 1), c], ArrowRight: [r, c + rtl], ArrowLeft: [r, c - rtl], Home: [r, 0], End: [r, r - 1] } as Record<string, [number, number]>)[e.key]
            if (to) (e.preventDefault(), go(...to))
            else if ((e.key === "Enter" || e.key === " ") && onLinkChange) (e.preventDefault(), change(r, c))
          }}>
          <thead><tr><td />{rooms.slice(0, -1).map((c, i) => <th key={c.id} scope="col" className="h-32 w-9 align-bottom font-normal"><span className={cn("mx-auto block max-h-32 truncate pb-1.5 text-start [writing-mode:vertical-rl] rotate-180", over?.[1] === i && "font-semibold")}>{c.name}</span></th>)}</tr></thead>
          <tbody>
            {rooms.slice(1).map((row, i) => {
              const r = i + 1
              return (
                <tr key={row.id}>
                  <th scope="row" className={cn("max-w-44 truncate pe-3 text-end font-normal", over?.[0] === r && "font-semibold")}>{row.name}</th>
                  {rooms.slice(0, r).map((col, c) => {
                    const l = link(row.id, col.id)
                    const want = l?.want ?? "none"
                    return <td key={col.id} data-at={`${r}-${c}`} tabIndex={at[0] === r && at[1] === c ? 0 : -1} aria-label={`${row.name} ${WORD[want]} ${col.name}${l?.met === false ? ", not so in this plan" : ""}`} onFocus={() => (setAt([r, c]), setOver([r, c]))} onPointerEnter={() => setOver([r, c])} onClick={() => (go(r, c), change(r, c))} className={cn("size-9 border-s border-t border-border p-0 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring", c === r - 1 && "border-e", r === rooms.length - 1 && "border-b", onLinkChange && "cursor-pointer hover:bg-accent", want === "none" && "text-input", want === "apart" && "text-alarm", (want === "must" || want === "good") && "text-agent-ink")}><span className="grid place-items-center"><Mark want={want} met={l?.met} /></span></td>
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </ScrollRegion>
      <ul role="list" aria-label="Key" className="flex flex-wrap gap-x-5 gap-y-1.5">{ORDER.map((k) => <li key={k} className="flex items-center gap-1.5"><span className={cn(k === "none" ? "text-input" : k === "apart" ? "text-alarm" : "text-agent-ink")}><Mark want={k} /></span>{KEY[k]}</li>)}{broken > 0 && <li className="flex items-center gap-1.5"><svg viewBox="0 0 20 20" className="size-5" aria-hidden><path d="M4 4h10L4 14Z" className="fill-destructive" /></svg>Not so in this plan ({broken})</li>}</ul>
    </div>
  )
}
