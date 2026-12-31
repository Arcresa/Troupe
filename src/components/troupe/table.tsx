import * as React from "react"
import { ScrollRegion } from "@/components/troupe/scroll-region"
import { cn } from "@/lib/utils"

/** A plain table that scrolls sideways when it must. For sorting, ticking and totals, use DataTable. */
export function Table({ label, plain, className, ...props }: React.ComponentProps<"table"> & { /** Names the table. */ label: string; /** Without the box and the scrolling, for a small table inside something else. */ plain?: boolean }) {
  if (plain) return <table data-slot="table" aria-label={label} className={cn("w-full text-sm", className)} {...props} />
  return <ScrollRegion label={label} className="rounded-lg border border-border"><table data-slot="table" className={cn("w-full text-sm", className)} {...props} /></ScrollRegion>
}
export function TableHead({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead className={cn("bg-muted [&_th]:font-medium", className)} {...props} />
}
export function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody className={cn("[&>tr]:border-t [&>tr]:border-border [&>tr]:transition-colors [&>tr:hover]:bg-muted/60", className)} {...props} />
}
export function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return <tr className={cn("aria-selected:bg-secondary", className)} {...props} />
}
const cell = "px-4 py-2.5 align-top text-start"
/** The name of a column, or with scope="row" of a row. */
export function TableHeader({ scope = "col", numeric, className, ...props }: React.ComponentProps<"th"> & { /** Lines numbers up at the end. */ numeric?: boolean }) {
  return <th scope={scope} className={cn(cell, "font-medium", numeric && "text-end", className)} {...props} />
}
export function TableCell({ numeric, className, ...props }: React.ComponentProps<"td"> & { /** Lines numbers up at the end. */ numeric?: boolean }) {
  return <td className={cn(cell, "wrap-break-word", numeric && "text-end tabular-nums", className)} {...props} />
}
