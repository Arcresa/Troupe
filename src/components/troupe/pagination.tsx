"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/troupe/button"
import { IconButton } from "@/components/troupe/icon-button"
import { cn } from "@/lib/utils"

export interface PaginationProps extends Omit<React.ComponentProps<"nav">, "onChange"> {
  page: number
  pages: number
  onPageChange: (page: number) => void
  /** Names what is paged: "Sheets". */
  label: string
}
/** The numbers worth showing: both ends, this one and its neighbours. 0 stands for a gap. */
export function pageNumbers(page: number, pages: number): number[] {
  const want = [...new Set([1, 2, page - 1, page, page + 1, pages - 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b)
  // A gap of one number is not worth a gap.
  return want.flatMap((n, i) => (i && n - want[i - 1] === 2 ? [n - 1, n] : i && n - want[i - 1] > 2 ? [0, n] : [n]))
}
/** Pages of a long list. For a list people read from the top, load more at the end instead. */
export function Pagination({ page, pages, onPageChange, label, className, ...props }: PaginationProps) {
  return (
    <nav aria-label={`${label}, pages`} data-slot="pagination" className={cn("flex min-w-0 flex-wrap items-center gap-1", className)} {...props}>
      <IconButton label="Page before" disabled={page <= 1} onClick={() => onPageChange(page - 1)}><ChevronLeft className="rtl:rotate-180" /></IconButton>
      <ul role="list" className="flex flex-wrap items-center gap-1">
        {pageNumbers(page, pages).map((n, i) => <li key={n || `gap${i}`}>{n ? <Button size="icon-sm" variant={n === page ? "primary" : "ghost"} aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined} onClick={() => onPageChange(n)} className="w-auto min-w-8 px-2 tabular-nums">{n}</Button> : <span aria-hidden className="grid size-8 place-items-center text-quiet">…</span>}</li>)}
      </ul>
      <IconButton label="Next page" disabled={page >= pages} onClick={() => onPageChange(page + 1)}><ChevronRight className="rtl:rotate-180" /></IconButton>
    </nav>
  )
}
