"use client"

import * as React from "react"
import { ChevronRight, Search } from "lucide-react"
import { useCopy } from "@/hooks/troupe/use-copy"
import { Button, focusRing } from "@/components/troupe/button"
import { CopyButton } from "@/components/troupe/copy-button"
import { InputGroup, InputGroupInput, InputGroupText } from "@/components/troupe/input-group"
import { ScrollArea } from "@/components/troupe/scroll-area"
import { cn } from "@/lib/utils"

export interface DataViewProps extends Omit<React.ComponentProps<"figure">, "children"> {
  /** Names what it is: "Answer of the areas service". */
  label: string
  /** Anything that can be written as JSON. */
  data: unknown
  /** How many levels are open at first. */
  open?: number
  /** Shows a box to look through names and values. */
  searchable?: boolean
  /** Tallest it gets before it scrolls, in pixels. */
  maxHeight?: number
}
const isBox = (v: unknown): v is object => typeof v === "object" && v !== null
const entries = (v: object): [string, unknown][] => (Array.isArray(v) ? v.map((x, i) => [String(i), x]) : Object.entries(v))
const pathOf = (path: string, key: string, list: boolean) => (list ? `${path}[${key}]` : /^[\w$]+$/.test(key) ? (path ? `${path}.${key}` : key) : `${path}["${key}"]`)

/** Data as it came back from a tool, one level at a time. Look through it, and press a name to copy the way to it. */
export function DataView({ label, data, open = 1, searchable = true, maxHeight = 380, className, ...props }: DataViewProps) {
  const [find, setFind] = React.useState("")
  const [turned, setTurned] = React.useState<Record<string, boolean>>({})
  const { copy } = useCopy("The way to it is copied")
  const word = find.trim().toLowerCase()
  const has = React.useCallback((key: string, v: unknown): boolean => key.toLowerCase().includes(word) || (isBox(v) ? entries(v).some(([k, x]) => has(k, x)) : String(v).toLowerCase().includes(word)), [word])
  const mark = (t: string): React.ReactNode => { const i = word ? t.toLowerCase().indexOf(word) : -1; return i < 0 ? t : <>{t.slice(0, i)}<mark className="bg-agent-soft text-inherit outline-1 outline-agent-line">{t.slice(i, i + word.length)}</mark>{t.slice(i + word.length)}</> }
  const row = (key: string, v: unknown, path: string, deep: number): React.ReactNode => {
    if (word && !has(key, v)) return null
    const name = <Button variant="bare" title={`Copy ${path}`} aria-label={`${key}, copy the way to it`} onClick={() => copy(path)} className={cn("min-h-6 min-w-6 rounded-sm text-start hover:underline", focusRing)}>{mark(key)}</Button>
    if (!isBox(v)) return <li key={path} className="flex min-h-6.5 items-start gap-2 ps-5"><span className="shrink-0">{name}<span className="text-quiet" aria-hidden>:</span></span><span className={cn("min-w-0 wrap-anywhere", typeof v === "string" ? "text-success" : typeof v === "number" ? "text-warning" : "font-semibold")}>{typeof v === "string" ? <>“{mark(v)}”</> : mark(String(v))}</span></li>
    const list = entries(v)
    if (!list.length) return <li key={path} className="flex min-h-6.5 items-center ps-5">{name}<span className="ps-1.5 text-quiet">{Array.isArray(v) ? "an empty list" : "no fields"}</span></li>
    const on = word ? true : (turned[path] ?? deep < open)
    return (
      <li key={path}>
        <div className="flex min-h-6.5 items-center gap-0.5"><Button variant="bare" aria-expanded={on} aria-label={`${key}, ${list.length} inside`} onClick={() => setTurned({ ...turned, [path]: !on })} className={cn("grid size-6 -ms-1 shrink-0 place-items-center rounded-sm hover:bg-muted", focusRing)}><ChevronRight aria-hidden className={cn("size-3.5 transition-[rotate] duration-150 rtl:-scale-x-100 motion-reduce:transition-none", on && "rotate-90")} /></Button>{name}<span className="ps-1.5 text-quiet">{Array.isArray(v) ? `${list.length} in a list` : on ? "" : `${list.length} ${list.length === 1 ? "field" : "fields"}`}</span></div>
        {on && <ul role="list" className="ms-[7px] border-s border-border ps-2.5">{list.map(([k, x]) => row(k, x, pathOf(path, k, Array.isArray(v)), deep + 1))}</ul>}
      </li>
    )
  }
  const nothing = word && isBox(data) && !entries(data).some(([k, v]) => has(k, v))
  return (
    <figure data-slot="data-view" className={cn("min-w-0 overflow-hidden rounded-lg border border-border bg-card text-sm text-card-foreground", className)} {...props}>
      <figcaption className="flex min-h-11 flex-wrap items-center gap-1.5 border-b border-border py-1 ps-4 pe-1.5">
        <span className="min-w-24 flex-1 truncate font-medium">{label}</span>
        {searchable && <InputGroup className="h-8 w-44"><InputGroupText><Search aria-hidden className="size-3.5" /></InputGroupText><InputGroupInput type="search" aria-label={`Search ${label}`} placeholder="Search" value={find} onChange={(e) => setFind(e.target.value)} /></InputGroup>}
        <CopyButton value={() => JSON.stringify(data, null, 2)} label="Copy all of it" />
      </figcaption>
      <ScrollArea label={label} orientation="both" viewportClassName="max-h-(--data-high)" style={{ "--data-high": `${maxHeight}px` } as React.CSSProperties}>
        <div dir="ltr" className="p-3 font-mono text-[13px] leading-6.5">
          {nothing ? <p role="status" className="px-2 font-sans text-quiet">Nothing here says “{find}”.</p> : isBox(data) ? <ul role="list">{entries(data).map(([k, v]) => row(k, v, pathOf("", k, Array.isArray(data)), 1))}</ul> : <p>{String(data)}</p>}
        </div>
      </ScrollArea>
    </figure>
  )
}
