"use client"

import * as React from "react"
import { useFlip } from "@/hooks/troupe/use-flip"
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react"
import { announce } from "@/hooks/troupe/use-announce"
import { Checkbox } from "@/components/troupe/checkbox"
import { Button, focusRing } from "@/components/troupe/button"
import { ScrollRegion } from "@/components/troupe/scroll-region"
import { Skeleton } from "@/components/troupe/skeleton"
import { cn } from "@/lib/utils"

export interface Column<Row> {
  key: string
  header: string
  /** What the cell shows. Falls back to the row's own value for this key. */
  cell?: (row: Row) => React.ReactNode
  /** What it sorts by. Makes the column sortable. */
  sort?: (row: Row) => string | number | null
  /** Numbers read best at the end of the cell. */
  align?: "start" | "end"
  /** Hide on narrow tables. */
  wide?: boolean
  className?: string
}
export interface DataTableProps<Row> extends Omit<React.ComponentProps<"div">, "children" | "onSelect"> {
  /** Names the table. */
  label: string
  rows: readonly Row[]
  columns: Column<Row>[]
  /** A stable id for each row. */
  rowId: (row: Row) => string
  /** The first column names the row. This says how, when it is not plain text. */
  rowLabel?: (row: Row) => string
  /** Sorted by this from the start. */
  defaultSort?: { key: string; down?: boolean }
  /** Shows a checkbox on every row. */
  selected?: readonly string[]
  onSelectedChange?: (ids: string[]) => void
  /** Rows are on their way. What is already there stays, dimmed. */
  loading?: boolean
  /** Shown when there are no rows. Say what would be here. */
  empty?: React.ReactNode
  /** A last line, such as totals. One cell per column, by key. */
  footer?: Record<string, React.ReactNode>
}
const compare = (a: string | number | null, b: string | number | null) => (typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" }))

/** Rows to sort, scan and select. A real table, so every screen reader can walk through it. */
export function DataTable<Row>({ label, rows, columns, rowId, rowLabel, defaultSort, selected, onSelectedChange, loading, empty = "Nothing here yet.", footer, className, ...props }: DataTableProps<Row>) {
  const [sort, setSort] = React.useState(defaultSort ?? null)
  const by = columns.find((c) => c.key === sort?.key)?.sort
  const sorted = React.useMemo(() => {
    if (!by) return [...rows]
    // Rows without a value stay at the end, whichever way the rest is sorted.
    return [...rows].sort((a, b) => {
      const [x, y] = [by(a), by(b)]
      if (x === null || y === null) return Number(x === null) - Number(y === null)
      return compare(x, y) * (sort?.down ? -1 : 1)
    })
  }, [rows, by, sort?.down])
  const press = (c: Column<Row>) => {
    const down = sort?.key === c.key ? !sort.down : false
    setSort({ key: c.key, down })
    announce(`Sorted by ${c.header}, ${down ? "descending" : "ascending"}`)
  }
  const ids = sorted.map(rowId)
  // Rows travel to where the new order puts them.
  const body = useFlip<HTMLTableSectionElement>(ids.join())
  const chosen = selected ?? []
  const all = ids.length > 0 && ids.every((i) => chosen.includes(i))
  const pick = onSelectedChange && selected
  const cellClass = (c: Column<Row>) => cn("px-3 py-2", c.align === "end" ? "text-end tabular-nums" : "text-start", c.wide && "@max-2xl:hidden", c.className)
  const name = (r: Row) => rowLabel?.(r) ?? String((r as Record<string, unknown>)[columns[0].key] ?? rowId(r))
  return (
    <div data-slot="data-table" className={cn("@container min-w-0", className)} {...props}>
      <ScrollRegion label={label} aria-busy={loading || undefined} className="max-h-[inherit] rounded-lg border border-border">
        <table className={cn("w-full border-separate border-spacing-0 text-sm", loading && rows.length > 0 && "tp-dim")}>
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr className="[&>*]:sticky [&>*]:top-0 [&>*]:z-10 [&>*]:border-b [&>*]:border-border [&>*]:bg-muted">
              {pick && <th scope="col" className="w-10 ps-3 text-start"><Checkbox aria-label={all ? "Select none" : `Select all ${ids.length}`} checked={all ? true : ids.some((i) => chosen.includes(i)) ? "indeterminate" : false} onCheckedChange={() => onSelectedChange(all ? chosen.filter((i) => !ids.includes(i)) : [...new Set([...chosen, ...ids])])} /></th>}
              {columns.map((c) => {
                const on = sort?.key === c.key
                const Icon = !on ? ChevronsUpDown : sort.down ? ArrowDown : ArrowUp
                return (
                  <th key={c.key} scope="col" aria-sort={c.sort && on ? (sort.down ? "descending" : "ascending") : undefined} className={cn(cellClass(c), "text-[13px] font-medium whitespace-nowrap text-quiet")}>
                    {c.sort ? <Button variant="bare" onClick={() => press(c)} className={cn("-mx-1.5 inline-flex min-h-6 items-center gap-1 rounded-sm px-1.5 hover:text-foreground", on && "text-foreground", c.align === "end" && "flex-row-reverse", focusRing)}>{c.header}<Icon aria-hidden className={cn("size-3.5", !on && "opacity-50")} /></Button> : c.header}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody ref={body}>
            {sorted.map((r) => {
              const id = rowId(r)
              return (
                <tr key={id} data-flip={id} data-state={chosen.includes(id) ? "selected" : undefined} className="transition-colors duration-100 hover:bg-muted data-[state=selected]:bg-accent [&:not(:last-child)>*]:border-b [&>*]:border-border">
                  {pick && <td className="ps-3"><Checkbox aria-label={`Select ${name(r)}`} checked={chosen.includes(id)} onCheckedChange={(v) => onSelectedChange(v ? [...chosen, id] : chosen.filter((i) => i !== id))} /></td>}
                  {columns.map((c, i) => {
                    const content = c.cell ? c.cell(r) : ((r as Record<string, React.ReactNode>)[c.key] ?? <span className="text-quiet"><span aria-hidden>–</span><span className="sr-only">Not given</span></span>)
                    return i === 0 ? <th key={c.key} scope="row" className={cn(cellClass(c), "font-medium")}>{content}</th> : <td key={c.key} className={cellClass(c)}>{content}</td>
                  })}
                </tr>
              )
            })}
            {!sorted.length && (loading ? [0, 1, 2].map((i) => <tr key={i}><td colSpan={columns.length + (pick ? 1 : 0)} className="px-3 py-2.5"><Skeleton className={["w-3/4", "w-1/2", "w-2/3"][i]} /></td></tr>) : <tr><td colSpan={columns.length + (pick ? 1 : 0)} className="px-3 py-10 text-center text-quiet">{empty}</td></tr>)}
          </tbody>
          {footer && sorted.length > 0 && <tfoot><tr className="[&>*]:border-t [&>*]:border-border [&>*]:bg-muted">{pick && <td />}{columns.map((c, i) => (i === 0 ? <th key={c.key} scope="row" className={cn(cellClass(c), "font-semibold")}>{footer[c.key]}</th> : <td key={c.key} className={cn(cellClass(c), "font-semibold")}>{footer[c.key]}</td>))}</tr></tfoot>}
        </table>
      </ScrollRegion>
    </div>
  )
}
