"use client"

import * as React from "react"
import { ChevronRight } from "lucide-react"
import { Button, focusRing } from "@/components/troupe/button"
import { Badge } from "@/components/troupe/badge"
import { cn } from "@/lib/utils"

export interface SchemaField {
  name: string
  type: string
  required?: boolean
  description?: string
  /** What is inside an object or a list. */
  fields?: SchemaField[]
}
export interface SchemaDisplayProps extends Omit<React.ComponentProps<"section">, "children"> {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
  /** Parts in braces are set apart: "/projects/{id}/sheets". */
  path: string
  description?: string
  parameters?: SchemaField[]
  body?: SchemaField[]
  returns?: SchemaField[]
}
/** One call to a service: where it goes, what it takes and what comes back. */
export function SchemaDisplay({ method, path, description, parameters, body, returns, className, ...props }: SchemaDisplayProps) {
  return (
    <section aria-label={`${method} ${path}`} data-slot="schema-display" className={cn("min-w-0 rounded-lg border border-border bg-card text-sm text-card-foreground", className)} {...props}>
      <div className="grid gap-2 p-4">
        <p className="flex min-w-0 flex-wrap items-center gap-3"><Badge variant={method === "GET" ? "neutral" : method === "DELETE" ? "destructive" : "warning"} className="font-mono">{method}</Badge><code dir="ltr" className="min-w-0 font-mono text-[13px] wrap-anywhere">{path.split(/(\{[^}]*\})/).map((p, i) => (i % 2 ? <span key={i} className="bg-secondary px-1 font-medium">{p}</span> : p))}</code></p>
        {description && <p className="text-quiet">{description}</p>}
      </div>
      {([["Parameters", parameters], ["Sends", body], ["Returns", returns]] as const).map(([title, fields]) => fields && fields.length > 0 && <div key={title} className="border-t border-border p-4"><h3 className="pb-2 font-medium">{title}</h3><Fields fields={fields} /></div>)}
    </section>
  )
}
function Fields({ fields, deep = 0 }: { fields: SchemaField[]; deep?: number }) {
  return <ul role="list" className={cn("grid", deep > 0 && "ms-1.5 border-s border-border ps-3")}>{fields.map((f) => <FieldRow key={f.name} field={f} deep={deep} />)}</ul>
}
function FieldRow({ field: f, deep }: { field: SchemaField; deep: number }) {
  const [open, setOpen] = React.useState(deep < 1)
  const line = <span className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 font-mono text-[13px]"><span className="font-medium wrap-anywhere">{f.name}</span><span className="text-quiet">{f.type}</span>{f.required && <span className="font-sans text-quiet">required</span>}</span>
  return (
    <li className="min-w-0 py-1">
      {f.fields?.length ? <Button variant="bare" aria-expanded={open} onClick={() => setOpen(!open)} className={cn("flex w-full min-w-0 items-center gap-1.5 rounded-sm text-start", focusRing)}><ChevronRight aria-hidden className={cn("size-3.5 shrink-0 text-quiet transition-transform duration-150 rtl:rotate-180 motion-reduce:transition-none", open && "rotate-90 rtl:rotate-90")} />{line}</Button> : <div className="ps-5">{line}</div>}
      {f.description && <p className="ps-5 text-[13px] text-quiet">{f.description}</p>}
      {!!f.fields?.length && open && <div className="ps-0.5 pt-1"><Fields fields={f.fields} deep={deep + 1} /></div>}
    </li>
  )
}
