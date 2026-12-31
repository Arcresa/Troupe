"use client"

import * as React from "react"
import { Badge } from "@/components/troupe/badge"
import { Button, focusRing } from "@/components/troupe/button"
import { DataTable } from "@/components/troupe/data-table"
import { Input } from "@/components/troupe/input"
import { cn } from "@/lib/utils"

export interface Sheet {
  id: string
  /** The sheet's number: "A-101". */
  number: string
  title: string
  revision?: string
  status: "draft" | "checked" | "issued" | "outdated"
  /** ISO date of the last change. */
  changed?: string
  /** Who or what changed it. */
  by?: string
}
export interface SheetSetProps extends React.ComponentProps<"section"> {
  label?: string
  sheets: Sheet[]
  onOpen?: (id: string) => void
  /** Shows ticks and a button. Called with the ticked sheets. */
  onIssue?: (ids: string[]) => void
  loading?: boolean
}
const STATUS = { draft: ["neutral", "Draft", 1], checked: ["success", "Checked", 2], issued: ["outline", "Issued", 3], outdated: ["warning", "Out of date", 0] } as const
/** Every sheet of a project: which revision it is on, whether it was checked, and what goes out next. */
export function SheetSet({ label = "Sheets", sheets, onOpen, onIssue, loading, className, ...props }: SheetSetProps) {
  const [q, setQ] = React.useState("")
  const [picked, setPicked] = React.useState<string[]>([])
  const shown = sheets.filter((s) => `${s.number} ${s.title}`.toLowerCase().includes(q.trim().toLowerCase()))
  const out = sheets.filter((s) => picked.includes(s.id))
  const risky = out.filter((s) => s.status === "draft" || s.status === "outdated").length
  return (
    <section aria-label={label} data-slot="sheet-set" className={cn("grid min-w-0 gap-3 text-sm", className)} {...props}>
      <div className="flex min-h-10 flex-wrap items-center gap-3">
        <Input type="search" aria-label="Find a sheet" placeholder="Find a sheet" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-56" />
        {onIssue && <span className="ms-auto flex flex-wrap items-center gap-3">{risky > 0 && <span className="text-warning">{risky} of them {risky === 1 ? "is" : "are"} not checked</span>}<Button aria-disabled={!out.length} onClick={() => out.length && onIssue(out.map((s) => s.id))}>{out.length ? `Issue ${out.length} ${out.length === 1 ? "sheet" : "sheets"}` : "Tick sheets to issue"}</Button></span>}
      </div>
      <DataTable
        label={label} rows={shown} rowId={(s) => s.id} rowLabel={(s) => `${s.number} ${s.title}`} loading={loading} defaultSort={{ key: "number" }} className="max-h-[28rem]"
        {...(onIssue && { selected: picked, onSelectedChange: setPicked })}
        empty={q ? `No sheet matches “${q}”.` : "No sheets yet."}
        columns={[
          { key: "number", header: "Number", sort: (s) => s.number, className: "whitespace-nowrap", cell: (s) => (onOpen ? <Button variant="bare" onClick={() => onOpen(s.id)} aria-label={`Open ${s.number} ${s.title}`} className={cn("min-h-6 underline decoration-1 underline-offset-3 hover:decoration-2", focusRing)}>{s.number}</Button> : s.number) },
          { key: "title", header: "Title", sort: (s) => s.title },
          { key: "revision", header: "Revision", sort: (s) => s.revision ?? null },
          { key: "status", header: "Status", sort: (s) => STATUS[s.status][2], cell: (s) => <Badge variant={STATUS[s.status][0]}>{STATUS[s.status][1]}</Badge> },
          { key: "changed", header: "Changed", wide: true, sort: (s) => s.changed ?? null, cell: (s) => (s.changed ? <span className="whitespace-nowrap text-quiet">{new Date(`${s.changed.slice(0, 10)}T12:00:00`).toLocaleDateString("en", { day: "numeric", month: "short" })}{s.by && `, ${s.by}`}</span> : undefined) },
        ]}
      />
    </section>
  )
}
