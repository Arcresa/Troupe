"use client"

import * as React from "react"
import { Check, ChevronRight, Minus } from "lucide-react"
import { cn } from "@/lib/utils"

export interface TreeNode {
  id: string
  label: string
  /** Short extra text at the end of the row, such as a count. */
  note?: string
  icon?: React.ReactNode
  children?: TreeNode[]
}
export interface TreeProps extends Omit<React.ComponentProps<"ul">, "onSelect"> {
  label: string
  nodes: TreeNode[]
  /** Branches that start open. */
  defaultOpen?: readonly string[]
  /** The row that is open elsewhere on the page. */
  value?: string | null
  onValueChange?: (id: string) => void
  /** Ids of ticked rows without children. Gives every row a tick. A branch follows what is in it. */
  checked?: readonly string[]
  onCheckedChange?: (ids: string[]) => void
}
const leaves = (n: TreeNode): string[] => (n.children?.length ? n.children.flatMap(leaves) : [n.id])

/** Nested things: layers, levels, project folders. One tab stop, then arrow keys, as in a file manager. */
export function Tree({ label, nodes, defaultOpen = [], value, onValueChange, checked, onCheckedChange, className, ...props }: TreeProps) {
  const [open, setOpen] = React.useState(() => new Set(defaultOpen))
  const [at, setAt] = React.useState<string | null>(null)
  const list = React.useRef<HTMLUListElement>(null)
  const typed = React.useRef({ text: "", time: 0 })
  const rows: { node: TreeNode; level: number; parent: string | null; pos: number; of: number }[] = []
  const walk = (ns: TreeNode[], level: number, parent: string | null) => ns.forEach((node, i) => (rows.push({ node, level, parent, pos: i + 1, of: ns.length }), node.children && open.has(node.id) && walk(node.children, level + 1, node.id)))
  walk(nodes, 1, null)
  const stop = rows.some((r) => r.node.id === at) ? at : rows.some((r) => r.node.id === value) ? value : rows[0]?.node.id
  const go = (id?: string | null) => id && (setAt(id), list.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus())
  const flip = (id: string, on = !open.has(id)) => setOpen((o) => (on ? new Set([...o, id]) : new Set([...o].filter((x) => x !== id))))
  const ticked = (n: TreeNode) => {
    const ids = leaves(n)
    const on = ids.filter((i) => checked!.includes(i)).length
    return on === 0 ? false : on === ids.length ? true : "mixed"
  }
  const tick = (n: TreeNode) => {
    const ids = leaves(n)
    onCheckedChange?.(ticked(n) === true ? checked!.filter((c) => !ids.includes(c)) : [...new Set([...checked!, ...ids])])
  }
  const key = (e: React.KeyboardEvent) => {
    const i = rows.findIndex((r) => r.node.id === (e.target as HTMLElement).dataset.id)
    const row = rows[i]
    if (!row || e.metaKey || e.ctrlKey || e.altKey) return
    const { node } = row
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl"
    const branch = !!node.children?.length
    const k = rtl && e.key.startsWith("Arrow") ? ({ ArrowLeft: "ArrowRight", ArrowRight: "ArrowLeft" }[e.key] ?? e.key) : e.key
    if (k === "ArrowDown") go(rows[i + 1]?.node.id)
    else if (k === "ArrowUp") go(rows[i - 1]?.node.id)
    else if (k === "Home") go(rows[0].node.id)
    else if (k === "End") go(rows.at(-1)!.node.id)
    else if (k === "ArrowRight") branch && (open.has(node.id) ? go(node.children![0].id) : flip(node.id, true))
    else if (k === "ArrowLeft") branch && open.has(node.id) ? flip(node.id, false) : go(row.parent)
    else if (k === "Enter") onValueChange ? onValueChange(node.id) : branch && flip(node.id)
    else if (k === " ") checked ? tick(node) : onValueChange ? onValueChange(node.id) : branch && flip(node.id)
    else if (k.length === 1) {
      const t = typed.current
      const now = Date.now()
      t.text = (now - t.time > 600 ? "" : t.text) + k.toLowerCase()
      t.time = now
      go([...rows.slice(i + (t.text.length > 1 ? 0 : 1)), ...rows.slice(0, i + 1)].find((r) => r.node.label.toLowerCase().startsWith(t.text))?.node.id)
    } else return
    e.preventDefault()
  }
  // Only what is opened later unfolds. What was there from the start is simply there.
  const [first] = React.useState(() => new Set(rows.map((r) => r.node.id)))
  return (
    <ul ref={list} role="tree" aria-label={label} aria-multiselectable={checked ? true : undefined} data-slot="tree" onKeyDown={key} className={cn("grid min-w-0 grid-cols-[minmax(0,1fr)] text-sm", className)} {...props}>
      {rows.map(({ node, level, pos, of }) => {
        const branch = !!node.children?.length
        const state = checked && ticked(node)
        return (
          <li
            key={node.id} role="treeitem" data-id={node.id} tabIndex={node.id === stop ? 0 : -1}
            aria-level={level} aria-posinset={pos} aria-setsize={of} aria-expanded={branch ? open.has(node.id) : undefined} aria-checked={state} aria-selected={checked ? undefined : node.id === value}
            onFocus={() => setAt(node.id)}
            onClick={() => (checked ? tick(node) : onValueChange?.(node.id), branch && !checked && flip(node.id))}
            style={{ paddingInlineStart: `${(level - 1) * 1.15 + 0.25}rem` }}
            className={cn("flex min-h-8 cursor-default items-center gap-1.5 rounded-md pe-2.5 outline-none select-none hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-selected:bg-accent aria-selected:font-medium [&_svg]:size-4 [&_svg]:shrink-0", !first.has(node.id) && "tp-cascade")}
          >
            <span className="grid size-6 shrink-0 place-items-center" onClick={(e) => branch && (e.stopPropagation(), flip(node.id))}>{branch && <ChevronRight className={cn("text-quiet transition-transform duration-150 motion-reduce:transition-none rtl:rotate-180", open.has(node.id) && "rotate-90 rtl:rotate-90")} />}</span>
            {checked && <span aria-hidden className={cn("grid size-4 shrink-0 place-items-center border border-input bg-background [&_svg]:size-3", state && "border-primary bg-primary text-primary-foreground")}>{state === "mixed" ? <Minus /> : state && <Check />}</span>}
            {node.icon}
            <span className="min-w-0 flex-1 truncate">{node.label}</span>
            {node.note && <span className="sr-only">, </span>}
            {node.note && <span className="shrink-0 text-[13px] font-normal text-quiet tabular-nums">{node.note}</span>}
          </li>
        )
      })}
    </ul>
  )
}
