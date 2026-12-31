import * as React from "react"
import { cn } from "@/lib/utils"

export interface DrawingFrameProps extends Omit<React.ComponentProps<"figure">, "title"> {
  /** What the drawing shows. */
  title: string
  /** The number of the sheet: "A-301". */
  number?: string
  /** The rest of the block in the corner: scale, date, who drew it. */
  facts?: { label: string; value: string }[]
  /** Letters and numbers along the edges, to say where something is: "B3". */
  coordinates?: boolean
  /** How many fields across. */
  columns?: number
  /** How many fields down. */
  rows?: number
}

/** The frame round a drawing: a border, letters along the edge, and the block in the corner that says what it is. */
export function DrawingFrame({ title, number, facts = [], coordinates = true, columns = 6, rows = 4, className, children, ...props }: DrawingFrameProps) {
  const across = Array.from({ length: columns }, (_, i) => String(i + 1))
  const down = Array.from({ length: rows }, (_, i) => String.fromCharCode(65 + i))
  const edge = "flex text-[12px] text-quiet"
  const mark = "flex flex-1 items-center justify-center"
  return (
    <figure data-slot="drawing-frame" className={cn("grid border border-foreground bg-background p-1.5 text-foreground", coordinates && "grid-cols-[1.25rem_minmax(0,1fr)_1.25rem] grid-rows-[1.25rem_minmax(0,1fr)_1.25rem] p-0", className)} {...props}>
      {coordinates && (
        <>
          <div aria-hidden className={cn(edge, "col-start-2 row-start-1 divide-x divide-border")}>{across.map((n) => <span key={n} className={mark}>{n}</span>)}</div>
          <div aria-hidden className={cn(edge, "col-start-2 row-start-3 divide-x divide-border")}>{across.map((n) => <span key={n} className={mark}>{n}</span>)}</div>
          <div aria-hidden className={cn(edge, "col-start-1 row-start-2 flex-col divide-y divide-border")}>{down.map((n) => <span key={n} className={mark}>{n}</span>)}</div>
          <div aria-hidden className={cn(edge, "col-start-3 row-start-2 flex-col divide-y divide-border")}>{down.map((n) => <span key={n} className={mark}>{n}</span>)}</div>
        </>
      )}
      <div className={cn("relative grid min-w-0 grid-rows-[minmax(0,1fr)_auto] border-2 border-foreground", coordinates && "col-start-2 row-start-2")}>
        <div className="relative min-w-0 overflow-hidden">{children}</div>
        <figcaption className="flex flex-wrap items-stretch border-t border-foreground text-[13px]">
          <span className="flex min-w-40 flex-1 items-center px-3 py-2 font-heading text-base font-semibold">{title}</span>
          <dl className="flex flex-wrap items-stretch">{facts.map((f) => <div key={f.label} className="grid content-center border-s border-border px-3 py-1.5"><dt className="text-[12px] leading-tight text-quiet">{f.label}</dt><dd className="font-medium">{f.value}</dd></div>)}</dl>
          {number && <span className="flex items-center border-s border-foreground bg-foreground px-4 font-heading text-lg font-semibold text-background">{number}</span>}
        </figcaption>
      </div>
    </figure>
  )
}
