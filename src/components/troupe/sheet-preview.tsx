"use client"

import * as React from "react"
import { Download, ExternalLink } from "lucide-react"
import { fileName, saveFile } from "@/lib/troupe/files"
import { announce } from "@/hooks/troupe/use-announce"
import { Button } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { Segmented } from "@/components/troupe/segmented"
import { Table } from "@/components/troupe/table"
import { cn } from "@/lib/utils"

export type SheetCell = string | number | boolean | null | { value: string | number | null; /** What works it out: "=SUM(B2:B9)". */ formula?: string; strong?: boolean }
export interface SheetTab {
  name: string
  /** Row by row. The first row holds the names of the columns, unless `header` is false. */
  rows: SheetCell[][]
  header?: boolean
  /** How the numbers of a column are written, by its place. */
  formats?: Record<number, (n: number) => string>
}
export interface SheetPreviewProps extends Omit<React.ComponentProps<"figure">, "children"> {
  /** Name of the file: "Areas.xlsx". */
  name: string
  /** In the order of their tabs. */
  sheets: SheetTab[]
  /** Tallest it gets before it scrolls, in pixels. */
  maxHeight?: number
  /** Rows shown at first. The rest come with a button. */
  most?: number
  /** Shows a button that opens it where it lives. */
  onOpen?: () => void
}
type Spot = [row: number, column: number]
const letter = (i: number): string => (i >= 26 ? letter(Math.floor(i / 26) - 1) : "") + String.fromCharCode(65 + (i % 26))
const valueOf = (c: SheetCell | undefined) => (c && typeof c === "object" ? c.value : (c ?? null))
const plainNumber = (n: number) => n.toLocaleString("en", { maximumFractionDigits: 2 })

/** Reads comma, semicolon or tab separated text, with quotes, as a sheet. */
export function sheetFromCsv(text: string, name = "Sheet 1"): SheetTab {
  const mark = [",", ";", "\t"].map((m) => [m, text.split("\n", 1)[0].split(m).length] as const).sort((a, b) => b[1] - a[1])[0][0]
  const rows: string[][] = [[]]
  let [cell, quoted] = ["", false]
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) { if (c === '"' && text[i + 1] === '"') (cell += '"', i++); else if (c === '"') quoted = false; else cell += c }
    else if (c === '"' && !cell) quoted = true
    else if (c === mark) (rows.at(-1)!.push(cell), (cell = ""))
    else if (c === "\n") (rows.at(-1)!.push(cell.replace(/\r$/, "")), (cell = ""), rows.push([]))
    else cell += c
  }
  if (cell || rows.at(-1)!.length) rows.at(-1)!.push(cell.replace(/\r$/, ""))
  return { name, rows: rows.filter((r) => r.length && r.some((c) => c !== "")).map((r, y) => r.map((c) => (y && c.trim() !== "" && /^-?[\d.]+$/.test(c.trim()) && Number.isFinite(+c) && !/^0\d/.test(c.trim()) ? +c : c))) }
}
/** The other way round. */
export const sheetToCsv = ({ rows }: SheetTab) => rows.map((r) => r.map((c) => { const v = valueOf(c); const s = v === null ? "" : String(v); return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s }).join(",")).join("\n")

/** A spreadsheet in a reply. Look round it with the arrow keys or the pointer, see what a formula says, and get the sum of what is marked. */
export function SheetPreview({ name, sheets, maxHeight = 380, most = 60, onOpen, className, ...props }: SheetPreviewProps) {
  const [tab, setTab] = React.useState(0)
  const [from, setFrom] = React.useState<Spot>([0, 0])
  const [to, setTo] = React.useState<Spot>([0, 0])
  const [all, setAll] = React.useState(false)
  const grid = React.useRef<HTMLTableElement>(null)
  const down = React.useRef(false)
  const sheet = sheets[Math.min(tab, sheets.length - 1)]
  if (!sheet) return null
  const head = sheet.header !== false
  const wide = Math.max(...sheet.rows.map((r) => r.length), 1)
  const rows = all ? sheet.rows : sheet.rows.slice(0, most)
  const [r1, r2, c1, c2] = [Math.min(from[0], to[0]), Math.max(from[0], to[0]), Math.min(from[1], to[1]), Math.max(from[1], to[1])]
  const one = r1 === r2 && c1 === c2
  const marked = sheet.rows.slice(r1, r2 + 1).flatMap((r) => r.slice(c1, c2 + 1).map(valueOf))
  const numbers = marked.filter((v): v is number => typeof v === "number")
  const here = sheet.rows[to[0]]?.[to[1]]
  const formula = here && typeof here === "object" ? here.formula : undefined
  const write = (c: SheetCell | undefined, x: number) => { const v = valueOf(c); return v === null ? "" : typeof v === "number" ? (sheet.formats?.[x] ?? plainNumber)(v) : typeof v === "boolean" ? (v ? "Yes" : "No") : v }
  const numeric = Array.from({ length: wide }, (_, x) => sheet.rows.slice(head ? 1 : 0).some((r) => typeof valueOf(r[x]) === "number"))
  const go = (spot: Spot, more: boolean) => {
    const next: Spot = [Math.max(0, Math.min(rows.length - 1, spot[0])), Math.max(0, Math.min(wide - 1, spot[1]))]
    setTo(next)
    if (!more) setFrom(next)
    requestAnimationFrame(() => { const el = grid.current?.querySelector<HTMLElement>(`[data-spot="${next.join()}"]`); el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: "nearest", inline: "nearest" }) })
  }
  const keys = (e: React.KeyboardEvent) => {
    const jump = e.ctrlKey || e.metaKey
    const [y, x] = to
    const next: Spot | undefined = { ArrowUp: [jump ? 0 : y - 1, x], ArrowDown: [jump ? rows.length - 1 : y + 1, x], ArrowLeft: [y, jump ? 0 : x - 1], ArrowRight: [y, jump ? wide - 1 : x + 1], Home: [jump ? 0 : y, 0], End: [jump ? rows.length - 1 : y, wide - 1], PageDown: [y + 10, x], PageUp: [y - 10, x] }[e.key] as Spot | undefined
    if (next) return (e.preventDefault(), go(next, e.shiftKey))
    if (jump && e.key === "a") return (e.preventDefault(), setFrom([0, 0]), setTo([rows.length - 1, wide - 1]))
    if (jump && e.key === "c") {
      e.preventDefault()
      void navigator.clipboard?.writeText(sheet.rows.slice(r1, r2 + 1).map((r) => r.slice(c1, c2 + 1).map((c) => valueOf(c) ?? "").join("\t")).join("\n")).then(() => announce("Copied"))
    }
  }
  const place = one ? `${letter(c1)}${r1 + 1}` : `${letter(c1)}${r1 + 1}:${letter(c2)}${r2 + 1}`
  return (
    <figure data-slot="sheet-preview" className={cn("min-w-0 overflow-hidden rounded-lg border border-border bg-card text-sm text-card-foreground", className)} {...props}>
      <figcaption className="flex min-h-11 items-center gap-1 border-b border-border py-1 ps-4 pe-1.5">
        <span className="min-w-0 flex-1 truncate font-medium">{name}</span>
        <IconButton label="Save as CSV" onClick={() => saveFile(`${fileName(`${name.replace(/\.\w+$/, "")} ${sheet.name}`, "sheet")}.csv`, new Blob([sheetToCsv(sheet)], { type: "text/csv" }))}><Download aria-hidden /></IconButton>
        {onOpen && <IconButton label="Open the file" onClick={onOpen}><ExternalLink aria-hidden /></IconButton>}
      </figcaption>
      <div className="flex min-h-9 items-center gap-3 border-b border-border px-4 text-[13px]"><span className="w-16 shrink-0 font-medium tabular-nums">{place}</span><span className="min-w-0 truncate font-mono text-quiet">{formula ?? write(here, to[1])}</span></div>
      <ScrollArea label={`${name}, ${sheet.name}`} orientation="both" viewportClassName="max-h-(--sheet-high)" style={{ "--sheet-high": `${maxHeight}px` } as React.CSSProperties}>
        <Table ref={grid} plain label={`${name}, ${sheet.name}`} role="grid" aria-multiselectable aria-rowcount={sheet.rows.length} className="min-w-full border-separate border-spacing-0 text-[13px] select-none [&_tr>:last-child]:pe-5" onKeyDown={keys} onPointerLeave={() => (down.current = false)} onPointerUp={() => (down.current = false)}>
          <thead><tr><td className="sticky start-0 top-0 z-3 w-10 border-e border-b border-border bg-muted" />{Array.from({ length: wide }, (_, x) => <th key={x} scope="col" className={cn("sticky top-0 z-2 min-w-20 border-e border-b border-border bg-muted px-2.5 py-1 text-center font-normal text-quiet", x >= c1 && x <= c2 && "bg-foreground text-background")}>{letter(x)}</th>)}</tr></thead>
          <tbody>
            {rows.map((r, y) => (
              <tr key={y} aria-rowindex={y + 1}>
                <th scope="row" className={cn("sticky start-0 z-1 border-e border-b border-border bg-muted px-2 py-1 text-end font-normal whitespace-nowrap text-quiet tabular-nums", y >= r1 && y <= r2 && "bg-foreground text-background")}>{y + 1}</th>
                {Array.from({ length: wide }, (_, x) => {
                  const c = r[x]
                  const on = y >= r1 && y <= r2 && x >= c1 && x <= c2
                  const at = y === to[0] && x === to[1]
                  return (
                    <td
                      key={x} role="gridcell" data-spot={`${y},${x}`} tabIndex={at ? 0 : -1} aria-selected={on}
                      onPointerDown={(e) => { if (e.button) return; down.current = e.pointerType === "mouse"; go([y, x], e.shiftKey) }} onPointerEnter={() => down.current && setTo([y, x])}
                      className={cn("max-w-72 cursor-cell truncate border-e border-b border-border px-2.5 py-1.5 outline-none", numeric[x] && !(head && !y) && "text-end tabular-nums", ((head && !y) || (c && typeof c === "object" && c.strong)) && "font-semibold", c && typeof c === "object" && c.formula && "underline decoration-input decoration-dotted underline-offset-4", on && "bg-agent-soft", at && "outline-2 -outline-offset-2 outline-agent-ink")}
                    >{write(c, x)}</td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </Table>
      </ScrollArea>
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border px-2 py-1.5">
        {sheets.length > 1 ? <Segmented label="Sheets" value={String(tab)} onValueChange={(v) => (setTab(+v), setFrom([0, 0]), setTo([0, 0]), setAll(false))} options={sheets.map((s, i) => ({ value: String(i), label: s.name }))} /> : <span className="px-2 text-quiet tabular-nums">{sheet.rows.length} rows, {wide} columns</span>}
        {!all && sheet.rows.length > most && <Button size="sm" variant="ghost" onClick={() => setAll(true)}>Show all {sheet.rows.length} rows</Button>}
        <p role="status" className="px-2 text-quiet tabular-nums">{numbers.length > 1 ? <>Sum <span className="font-medium text-foreground">{plainNumber(numbers.reduce((a, b) => a + b, 0))}</span>, average {plainNumber(numbers.reduce((a, b) => a + b, 0) / numbers.length)}</> : !one && `${marked.length} marked`}</p>
      </div>
    </figure>
  )
}
