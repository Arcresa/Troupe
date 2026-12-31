"use client"

import * as React from "react"
import { Boundary } from "@/components/troupe/boundary"
import { Button } from "@/components/troupe/button"
import { BarList } from "@/components/troupe/bar-list"
import { Label } from "@/components/troupe/label"
import { Metric } from "@/components/troupe/metric"
import { RadioCard } from "@/components/troupe/radio-card"
import { RadioGroup } from "@/components/troupe/radio-group"
import { Switch } from "@/components/troupe/switch"
import { DataTable } from "@/components/troupe/data-table"
import { Progress } from "@/components/troupe/progress"
import { Separator } from "@/components/troupe/separator"
import { Skeleton } from "@/components/troupe/skeleton"
import { Field } from "@/components/troupe/field"
import { Input } from "@/components/troupe/input"
import { Textarea } from "@/components/troupe/textarea"
import { Notice } from "@/components/troupe/notice"
import { NumberField } from "@/components/troupe/number-field"
import { cn } from "@/lib/utils"

/** One piece of interface, as plain data. Pieces point at each other by id, so an agent can send them in any order. */
export interface SurfaceNode {
  id: string
  type: string
  /** Plain values, or `{ "$": "options.0.name" }` to read from the data. */
  props?: Record<string, unknown>
  children?: string[]
}
export interface SurfaceSpec {
  root: string
  nodes: SurfaceNode[]
  data?: Record<string, unknown>
}
export interface SurfaceContext {
  id: string
  /** The node's props, with data already filled in. */
  props: Record<string, unknown>
  children: React.ReactNode
  /** What someone entered in this piece. */
  value: unknown
  setValue: (value: unknown) => void
  /** Reports a press to your code. */
  act: (name: string) => void
}
type Kind = "string" | "number" | "boolean" | "array"
export interface SurfaceEntry {
  /** Props it can't be drawn without, and their kinds. */
  needs?: Record<string, Kind>
  render: (context: SurfaceContext) => React.ReactNode
}
export type SurfaceCatalog = Record<string, SurfaceEntry>

const text = (v: unknown) => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "")
const list = (v: unknown) => (Array.isArray(v) ? (v as Record<string, unknown>[]).filter((x) => x && typeof x === "object") : [])
/** Only addresses that open a page or a mail. Anything else, such as javascript:, is dropped. */
const safeUrl = (v: unknown) => (/^(https?:|mailto:)/i.test(text(v)) ? text(v) : undefined)

/** What an agent may use when you give it nothing else. Every entry is one of the kit's own components. */
export const surfaceCatalog: SurfaceCatalog = {
  column: { render: ({ children }) => <div className="grid min-w-0 gap-4">{children}</div> },
  row: { render: ({ children }) => <div className="flex min-w-0 flex-wrap items-start gap-4 [&>*]:min-w-0">{children}</div> },
  grid: { render: ({ children }) => <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(9rem,100%),1fr))] gap-5">{children}</div> },
  heading: { needs: { text: "string" }, render: ({ props }) => <h4 className="font-heading text-lg font-semibold text-balance">{text(props.text)}</h4> },
  text: { needs: { text: "string" }, render: ({ props }) => <p className={cn("max-w-[68ch] wrap-anywhere whitespace-pre-line", props.quiet === true && "text-quiet")}>{text(props.text)}</p> },
  link: { needs: { text: "string", url: "string" }, render: ({ props }) => (safeUrl(props.url) ? <a href={safeUrl(props.url)} target="_blank" rel="noreferrer" className="w-fit font-medium underline underline-offset-3">{text(props.text)}<span className="sr-only"> (opens a new tab)</span></a> : <span>{text(props.text)}</span>) },
  separator: { render: () => <Separator /> },
  notice: { needs: { title: "string" }, render: ({ props }) => <Notice kind={props.kind === "warning" || props.kind === "error" ? props.kind : "info"} title={text(props.title)}>{text(props.text)}</Notice> },
  metric: { needs: { label: "string", value: "string" }, render: ({ props }) => <Metric label={text(props.label)} value={text(props.value)} /> },
  progress: { needs: { label: "string", value: "number" }, render: ({ props }) => <div className="grid gap-1.5"><span aria-hidden>{text(props.label)}</span><Progress label={text(props.label)} value={Math.min(100, Math.max(0, Number(props.value)))} /></div> },
  bars: { needs: { label: "string", items: "array" }, render: ({ props }) => <div className="grid gap-3"><span aria-hidden className="font-medium">{text(props.label)}</span><BarList label={text(props.label)} items={list(props.items).map((i) => ({ label: text(i.label), value: Number(i.value) || 0 }))} /></div> },
  table: {
    needs: { label: "string", columns: "array", rows: "array" },
    render: ({ props }) => {
      const rows = list(props.rows)
      return <DataTable label={text(props.label)} rows={rows} rowId={(r) => String(rows.indexOf(r))} columns={list(props.columns).map((c) => ({ key: text(c.key), header: text(c.header) || text(c.key), align: c.align === "end" ? "end" as const : "start" as const, cell: (r: Record<string, unknown>) => text(r[text(c.key)]) || "–", sort: (r: Record<string, unknown>) => (typeof r[text(c.key)] === "number" ? (r[text(c.key)] as number) : text(r[text(c.key)]) || null) }))} />
    },
  },
  input: { needs: { label: "string" }, render: ({ props, value, setValue }) => <Field label={text(props.label)} hint={text(props.hint) || undefined}>{(c) => (props.long === true ? <Textarea {...c} value={text(value)} onChange={(e) => setValue(e.target.value)} /> : <Input {...c} value={text(value)} onChange={(e) => setValue(e.target.value)} />)}</Field> },
  number: { needs: { label: "string" }, render: ({ props, value, setValue }) => <Field label={text(props.label)} hint={text(props.hint) || undefined}>{(c) => <NumberField {...c} unit={text(props.unit) || undefined} min={typeof props.min === "number" ? props.min : undefined} max={typeof props.max === "number" ? props.max : undefined} step={typeof props.step === "number" ? props.step : 1} value={typeof value === "number" ? value : null} onValueChange={setValue} />}</Field> },
  choice: { needs: { label: "string", options: "array" }, render: ({ props, value, setValue }) => <div className="grid gap-2"><span aria-hidden className="font-medium">{text(props.label)}</span><RadioGroup aria-label={text(props.label)} value={text(value)} onValueChange={setValue}>{list(props.options).map((o) => <RadioCard key={text(o.value)} value={text(o.value)} label={text(o.label)} description={text(o.description) || undefined} />)}</RadioGroup></div> },
  switch: { needs: { label: "string" }, render: ({ id, props, value, setValue }) => <Label htmlFor={id} className="flex w-fit items-center gap-2.5 text-[length:inherit]"><Switch id={id} checked={value === true} onCheckedChange={setValue} />{text(props.label)}</Label> },
  button: { needs: { label: "string", action: "string" }, render: ({ props, act }) => <Button className="w-fit" variant={props.main === true ? "agent" : "outline"} onClick={() => act(text(props.action))}>{text(props.label)}</Button> },
}

const read = (data: unknown, path: string): unknown => path.split(".").reduce<unknown>((at, key) => (at && typeof at === "object" && Object.hasOwn(at, key) ? (at as Record<string, unknown>)[key] : undefined), data)
const fill = (v: unknown, data: unknown): unknown => (v && typeof v === "object" && !Array.isArray(v) && typeof (v as { $?: unknown }).$ === "string" ? read(data, (v as { $: string }).$) : v)
const kindOf = (v: unknown) => (Array.isArray(v) ? "array" : typeof v)
/** What is wrong with a description, in words an agent can act on. Empty when it is fine. Send it back to the model. */
export function checkSurface(spec: SurfaceSpec, catalog: SurfaceCatalog = surfaceCatalog): string[] {
  const nodes = Array.isArray(spec?.nodes) ? spec.nodes : []
  const ids = new Set(nodes.map((n) => n.id))
  const out = ids.has(spec?.root) ? [] : [`root "${spec?.root}" is not one of the nodes`]
  if (ids.size !== nodes.length) out.push("two nodes have the same id")
  for (const n of nodes) {
    const entry = Object.hasOwn(catalog, n.type) ? catalog[n.type] : undefined
    if (!entry) out.push(`${n.id}: "${n.type}" is not in the catalog. Use one of: ${Object.keys(catalog).join(", ")}`)
    for (const [key, kind] of Object.entries(entry?.needs ?? {})) if (kindOf(fill(n.props?.[key], spec.data)) !== kind) out.push(`${n.id}: "${key}" must be a ${kind}`)
    for (const c of n.children ?? []) if (!ids.has(c)) out.push(`${n.id}: child "${c}" does not exist`)
  }
  return out
}

export interface SurfaceProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** Names the whole piece. */
  label: string
  spec: SurfaceSpec
  /** Add your own pieces: `{ ...surfaceCatalog, options: { … } }`. Agents can use nothing that isn't here. */
  catalog?: SurfaceCatalog
  /** Called when a button is pressed, with everything that was entered. */
  onAction?: (action: { name: string; values: Record<string, unknown> }) => void
  /** More pieces are still arriving. Missing ones are drawn as dots. */
  streaming?: boolean
}
/** Draws an interface that an agent describes as data. It picks from your catalog and can never send code. */
export function Surface({ label, spec, catalog = surfaceCatalog, onAction, streaming, className, ...props }: SurfaceProps) {
  const uid = React.useId()
  const [entered, setEntered] = React.useState<Record<string, unknown>>({})
  const nodes = new Map((Array.isArray(spec?.nodes) ? spec.nodes : []).map((n) => [n.id, n]))
  const start = Object.fromEntries([...nodes.values()].filter((n) => n.props && "value" in n.props && ["input", "number", "choice", "switch"].includes(n.type)).map((n) => [n.id, fill(n.props!.value, spec.data)]))
  const values = { ...start, ...entered }
  const draw = (id: string, above: readonly string[]): React.ReactNode => {
    const node = nodes.get(id)
    if (!node) return streaming ? <Skeleton key={id} className="w-2/3 min-w-32" /> : null
    // A piece inside itself would never end.
    if (above.includes(id) || above.length > 24) return null
    const entry = Object.hasOwn(catalog, node.type) ? catalog[node.type] : undefined
    const filled = Object.fromEntries(Object.entries(node.props ?? {}).map(([k, v]) => [k, fill(v, spec.data)]))
    const lacks = Object.entries(entry?.needs ?? {}).some(([k, kind]) => kindOf(filled[k]) !== kind)
    if (!entry || lacks) return streaming ? <Skeleton key={id} className="w-2/3 min-w-32" /> : <p key={id} className="border border-dashed border-input p-3 text-quiet">A part of this can't be shown.</p>
    const children = node.children?.map((c) => draw(c, [...above, id]))
    return <Boundary key={id} what="a part of this" resetKeys={[spec]}><Piece entry={entry} context={{ id: `${uid}${id}`, props: filled, children, value: values[id], setValue: (v) => setEntered((e) => ({ ...e, [id]: v })), act: (name) => onAction?.({ name, values }) }} /></Boundary>
  }
  return <section aria-label={label} aria-busy={streaming || undefined} data-slot="surface" className={cn("wrap-anywhere @container relative min-w-0 overflow-x-clip rounded-xl border border-border bg-card p-4 text-sm text-card-foreground", className)} {...props}>{draw(spec?.root, [])}</section>
}
/** Runs inside the boundary, so that a piece that throws takes only itself down. */
function Piece({ entry, context }: { entry: SurfaceEntry; context: SurfaceContext }) {
  return entry.render(context)
}
