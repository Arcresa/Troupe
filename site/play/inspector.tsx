import * as React from "react"
import { RotateCcw, Search } from "lucide-react"
import type { Agent } from "@/lib/troupe/agent"
import { Badge } from "@/components/troupe/badge"
import { Button, focusRing } from "@/components/troupe/button"
import { DatePicker } from "@/components/troupe/date-picker"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/troupe/disclosure"
import { IconButton } from "@/components/troupe/icon-button"
import { Input } from "@/components/troupe/input"
import { InputGroup, InputGroupInput, InputGroupText } from "@/components/troupe/input-group"
import { NumberField } from "@/components/troupe/number-field"
import { Segmented } from "@/components/troupe/segmented"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/troupe/select"
import { Switch } from "@/components/troupe/switch"
import { TagInput } from "@/components/troupe/tag-input"
import { Textarea } from "@/components/troupe/textarea"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/troupe/tooltip"
import { cn } from "@/lib/utils"
import { cast } from "../../stories/cast"
import { PARTS, type PropDoc } from "../lib"
import { FROM_ONE, NATIVE, SENSIBLE } from "./native"
import { EXPORTS } from "./print"
import { applied, CONNECTED, GONE, type Instance, type Play } from "./tuned"

export const usePlay = (play: Play) => React.useSyncExternalStore(play.subscribe, play.read)
/** Everything that is known about a part's props, its own first. */
export function propsOf(name: string, part: string): PropDoc[] {
  const own = PARTS[name].find((p) => p.name === part)?.props ?? []
  return [...own, ...(NATIVE[part] ?? []).filter((n) => !own.some((p) => p.name === n.name))].map((p) => (SENSIBLE[`${part}.${p.name}`] ? { ...p, options: SENSIBLE[`${part}.${p.name}`] } : p))
}
/** Parts of this file that take something, in the order they are written. */
export const partsOf = (name: string) => [...new Set([...PARTS[name].map((p) => p.name), ...Object.keys(EXPORTS[name] ?? {}).filter((p) => NATIVE[p])])].filter((p) => propsOf(name, p).length)

const plain = (v: unknown, deep = 0): boolean => v === null || ["string", "number", "boolean", "undefined"].includes(typeof v) || (deep < 7 && typeof v === "object" && !React.isValidElement(v) && (Array.isArray(v) ? v.every((x) => plain(x, deep + 1)) : Object.getPrototypeOf(v) === Object.prototype && Object.values(v!).every((x) => plain(x, deep + 1))))
const isDay = (v: unknown) => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v)
const words = (i: Instance) => {
  const { label, title, name, children, value, agent } = i.props as Record<string, unknown>
  const found = [label, title, name, typeof children === "string" ? children : Array.isArray(children) ? children.find((c) => typeof c === "string" && c.trim()) : null, (agent as Agent | undefined)?.name, value].find((x) => typeof x === "string" && x.trim())
  return found ? String(found).trim().slice(0, 40) : null
}

/** Which control fits a prop. Nothing, when it can only be given in code. */
export function kindOf(p: PropDoc, v: unknown) {
  if (p.name === "asChild") return null
  if (p.options) return "choice"
  if (/^\(.*\) => |^React\.\w*Handler/.test(p.type) || typeof v === "function") return /=> (void|unknown|Promise<\w+>)$/.test(p.type) || /^on[A-Z]/.test(p.name) ? "callback" : null
  if (p.type === "boolean" || typeof v === "boolean") return "switch"
  if (p.type === "number" || typeof v === "number") return "number"
  if (/^Agent( \| null)?$/.test(p.type)) return "agent"
  if (v instanceof Date || p.type === "Date") return "date"
  if (isDay(v)) return "day"
  if (/^(readonly )?string\[\]$/.test(p.type)) return "words"
  if (typeof v === "string" || (v === undefined && /^(string|ReactNode)( \| (null|undefined))*$/.test(p.type))) return "text"
  if (v && typeof v === "object" && plain(v)) return "data"
  return null
}

function Data({ id, value, onChange }: { id: string; value: unknown; onChange: (v: unknown) => void }) {
  const given = JSON.stringify(value, null, 2)
  const [text, setText] = React.useState(given)
  const [wrong, setWrong] = React.useState(false)
  const mine = React.useRef(given)
  if (given !== mine.current && !wrong) {
    mine.current = given
    setText(given)
  }
  return (
    <Disclosure>
      <DisclosureTrigger className="min-h-8 w-fit text-[13px]">{Array.isArray(value) ? `Edit ${value.length} ${value.length === 1 ? "entry" : "entries"}` : "Edit the data"}</DisclosureTrigger>
      <DisclosureContent>
        <Textarea
          id={id} aria-label="As JSON" spellCheck={false} value={text} aria-invalid={wrong || undefined} rows={6} className="max-h-72 font-mono text-[13px]! leading-normal"
          onChange={(e) => {
            setText(e.target.value)
            try {
              const next = JSON.parse(e.target.value) as unknown
              mine.current = JSON.stringify(next, null, 2)
              setWrong(false)
              onChange(next)
            } catch {
              setWrong(true)
            }
          }}
        />
        {wrong && <p role="status" className="pt-1 text-[13px] text-alarm">Not finished yet: this is not complete JSON.</p>}
      </DisclosureContent>
    </Disclosure>
  )
}

/** A name such as ArtworkKind says little. Its choices do. */
function typeOf(doc: PropDoc) {
  const t = doc.options && !doc.type.includes('"') ? doc.options.map((o) => JSON.stringify(o)).join(" | ") : doc.type
  return t.length > 160 ? `${t.slice(0, 158)}…` : t
}

function Row({ doc, value, changed, live, onChange, onClear }: { doc: PropDoc; value: unknown; changed: boolean; live: boolean; onChange: (v: unknown) => void; onClear: () => void }) {
  const shown = typeOf(doc)
  const id = React.useId()
  const kind = live ? kindOf(doc, value) : null
  const start = doc.default === undefined ? undefined : (() => { const share = /^([\d.]+) \/ ([\d.]+)$/.exec(doc.default!); if (share) return +(+share[1] / +share[2]).toFixed(3); try { return JSON.parse(doc.default!) as unknown } catch { return undefined } })()
  const now = value === undefined ? start : value
  const wide = kind === "text" || kind === "date" || kind === "day" || kind === "words" || kind === "data" || (kind === "choice" && doc.options!.length > 2 && doc.options!.length <= 4)
  const connected = value !== undefined
  const control =
    kind === "choice" ? (
      doc.options!.length <= 4 && doc.options!.join("").length < 30
        ? <Segmented className="w-fit" label={doc.name} value={String(now ?? "")} onValueChange={(v) => onChange(doc.options!.find((o) => String(o) === v))} options={doc.options!.map((o) => ({ value: String(o), label: String(o) }))} />
        : <Select value={now === undefined ? "" : String(now)} onValueChange={(v) => onChange(doc.options!.find((o) => String(o) === v))}><SelectTrigger id={id} aria-label={doc.name} className="h-9 max-w-44"><SelectValue placeholder="None" /></SelectTrigger><SelectContent>{doc.options!.map((o) => <SelectItem key={o} value={String(o)}>{String(o)}</SelectItem>)}</SelectContent></Select>
    ) : kind === "switch" ? <Switch id={id} aria-label={doc.name} checked={now === true} onCheckedChange={onChange} />
    : kind === "callback" ? (doc.required ? null : <Switch id={id} aria-label={`${doc.name}, connected`} checked={connected} onCheckedChange={(on) => (on ? onChange(CONNECTED) : onChange(GONE))} />)
    : kind === "number" ? <NumberField label={doc.name} min={!FROM_ONE.test(doc.name) ? undefined : typeof now === "number" && !Number.isInteger(now) ? 0.1 : 1} value={typeof now === "number" ? now : null} step={typeof now === "number" && !Number.isInteger(now) ? 0.05 : 1} onValueChange={(n) => onChange(n === null ? GONE : n)} className="w-32" />
    : kind === "agent" ? <Select value={(now as Agent | undefined)?.id ?? ""} onValueChange={(v) => onChange(cast.find((a) => a.id === v))}><SelectTrigger id={id} aria-label={doc.name} className="h-9"><SelectValue placeholder="Nobody" /></SelectTrigger><SelectContent>{cast.map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}</SelectContent></Select>
    : kind === "date" ? <DatePicker label={doc.name} value={now instanceof Date && !Number.isNaN(+now) ? now.toISOString().slice(0, 10) : null} onValueChange={(d) => onChange(new Date(`${d}T12:00:00`))} />
    : kind === "day" ? <DatePicker label={doc.name} value={now as string} onValueChange={onChange} />
    : kind === "words" ? <TagInput aria-label={doc.name} noun="entry" value={(now as string[] | undefined) ?? []} onValueChange={onChange} />
    : kind === "data" ? <Data id={id} value={now} onChange={onChange} />
    : kind === "text" ? (
      String(now ?? "").length > 44 || String(now ?? "").includes("\n")
        ? <Textarea id={id} aria-label={doc.name} value={String(now ?? "")} rows={2} onChange={(e) => onChange(e.target.value)} />
        : <Input id={id} aria-label={doc.name} className="h-9" value={String(now ?? "")} placeholder={doc.required ? undefined : "Not set"} onChange={(e) => onChange(e.target.value === "" && !doc.required && doc.name !== "children" ? GONE : e.target.value)} />
    ) : null
  if (!control) return null
  return (
    <li data-prop={doc.name} className="grid grid-cols-[minmax(0,1fr)] gap-1.5 border-t border-border py-2">
      <div className="flex min-h-9 items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild><Button variant="bare" className={cn("min-w-0 truncate rounded-sm text-start text-sm underline decoration-input decoration-dotted underline-offset-4", focusRing)}>{doc.name}</Button></TooltipTrigger>
            <TooltipContent side={wide ? "top" : "left"} className="max-w-64">{doc.description || shown}</TooltipContent>
          </Tooltip>
          {changed && <IconButton size="icon-xs" label={`Put ${doc.name} back`} onClick={onClear}><RotateCcw /></IconButton>}
        </span>
        {!wide && control}
      </div>
      {wide && control}
    </li>
  )
}

type Group = [title: string, list: PropDoc[]]
const STATE = /^(default[A-Z]\w*|value|open|state|status|loading|busy|disabled|selected|current|running|paused|streaming|collapsed|muted|recording|live|over|undecided|filling|at|stage|step|checked|added|answer|error)$/
/** The kinds of props, in the order somebody needs them. A short list stays one list. */
export function grouped(docs: PropDoc[]): Group[] {
  const first = [...docs].sort((a, b) => Number(b.required) - Number(a.required))
  if (docs.length <= 7) return [["Props", first]]
  const callback = (p: PropDoc) => /^on[A-Z]/.test(p.name)
  const kinds: [string, (p: PropDoc) => boolean][] = [
    ["Needed", (p) => p.required],
    ["What it reports", callback],
    ["State", (p) => STATE.test(p.name)],
    ["Look and behaviour", (p) => !!p.options || p.type === "boolean" || p.type === "number"],
    ["Content", () => true],
  ]
  const by = new Map<string, PropDoc[]>()
  for (const p of docs) { const kind = kinds.find(([, is]) => is(p))![0]; by.set(kind, [...(by.get(kind) ?? []), p]) }
  // A list with nothing required starts with what it shows.
  return ["Needed", "Content", "State", "Look and behaviour", "What it reports"].filter((k) => by.has(k)).map((k) => [k, by.get(k)!])
}
function Line({ doc, plain }: { doc: PropDoc; /** Its group says already that it is needed. */ plain?: boolean }) {
  const type = typeOf(doc)
  return (
    <li className="grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-0.5 border-t border-border py-2.5 text-sm @2xl:grid-cols-[12rem_minmax(0,1fr)_7rem]">
      <p className="font-mono text-[13px] font-medium wrap-anywhere">{doc.name}{doc.required && !plain && <span className="font-sans font-normal text-quiet"> needed</span>}</p>
      <div className="grid min-w-0 gap-0.5"><p className="text-pretty">{doc.description}</p><p className="font-mono text-[13px] wrap-anywhere text-quiet">{type}</p></div>
      {doc.default !== undefined && <p className="text-[13px] text-quiet @2xl:text-end"><span className="@2xl:sr-only">Starts as </span><code className="font-mono wrap-anywhere">{doc.default}</code></p>}
    </li>
  )
}
const names = (list: PropDoc[]) => { const few = list.slice(0, 3).map((p) => p.name).join(", "); return list.length > 3 ? `${few} and ${list.length - 3} more` : few }

/** Every prop with its type, its default and what it does. What is needed is open, the rest is folded by kind, and a word finds any of them. */
export function Reference({ name }: { name: string }) {
  const parts = partsOf(name)
  const [q, setQ] = React.useState("")
  const [chosen, choose] = React.useState(parts[0])
  const part = parts.includes(chosen) ? chosen : parts[0]
  if (!part) return <p className="text-sm text-quiet">Takes the same props as the Radix UI part or HTML element it is built on.</p>
  const total = parts.reduce((n, p) => n + propsOf(name, p).length, 0)
  const word = q.trim().toLowerCase()
  const fits = (p: PropDoc) => !word || `${p.name} ${p.description}`.toLowerCase().includes(word)
  const groups = grouped(propsOf(name, part))
  const found = propsOf(name, part).filter(fits)
  return (
    <div className="@container grid grid-cols-[minmax(0,1fr)] gap-3">
      {(parts.length > 1 || total > 9) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {parts.length > 1 ? parts.length <= 4 && parts.join("").length < 60
            ? <Segmented label="Part" value={part} onValueChange={choose} options={parts.map((p) => ({ value: p, label: p }))} />
            : <Select value={part} onValueChange={choose}><SelectTrigger aria-label="Part" className="w-64 max-w-full"><SelectValue /></SelectTrigger><SelectContent>{parts.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent></Select> : <span className="text-sm text-quiet">{total} props, {groups[0][0] === "Needed" ? `${groups[0][1].length} of them needed` : "none of them needed"}</span>}
          {propsOf(name, part).length > 9 && <InputGroup className="w-full @lg:w-64"><InputGroupText aria-hidden><Search /></InputGroupText><InputGroupInput type="search" aria-label="Find a prop" placeholder="Find a prop" value={q} onChange={(e) => setQ(e.target.value)} /></InputGroup>}
        </div>
      )}
      <p role="status" className="sr-only">{word ? `${found.length} props found` : ""}</p>
      {word ? (found.length ? <ul role="list" className="border-b border-border">{found.map((d) => <Line key={d.name} doc={d} />)}</ul> : <p className="py-3 text-sm">No prop matches “{q}”.</p>)
        : groups.length === 1 ? <ul role="list" className="border-b border-border">{groups[0][1].map((d) => <Line key={d.name} doc={d} />)}</ul>
        : <div key={part} className="border-b border-border">{groups.map(([title, list], i) => (
            <Disclosure key={title} defaultOpen={i === 0}>
              <DisclosureTrigger className="min-h-11 rounded-none border-t border-border"><span className="font-medium">{title}</span><Badge variant="neutral">{list.length}</Badge><span className="min-w-0 truncate font-mono text-[13px] text-quiet group-data-[state=open]/disclosure:invisible">{names(list)}</span></DisclosureTrigger>
              <DisclosureContent><ul role="list" className="ps-0 @2xl:ps-4">{list.map((d) => <Line key={d.name} doc={d} plain />)}</ul></DisclosureContent>
            </Disclosure>
          ))}</div>}
    </div>
  )
}

/** Every prop of what stands on the stage. A change is drawn at once, and is written into the code. */
export function Inspector({ name, play }: { name: string; play: Play }) {
  usePlay(play)
  const parts = partsOf(name)
  const all = [...play.instances.values()]
  const here = (part: string) => { const mine = all.filter((i) => i.part === part); const own = mine.filter((i) => !i.inner); return (own.length ? own : mine).sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true })) }
  const [chosen, choose] = React.useState<string | null>(null)
  const [which, setWhich] = React.useState<Record<string, string>>({})
  const part = chosen && parts.includes(chosen) ? chosen : (parts.find((p) => here(p).length) ?? parts[0])
  if (!part) return <p className="py-4 text-sm text-quiet">Takes the same props as the Radix UI part or HTML element it is built on.</p>
  const list = here(part)
  const at = list.find((i) => i.id === which[part]) ?? list[0]
  const change = at && play.changes[at.id]
  const now = at ? applied(at.props, change) : {}
  const docs = propsOf(name, part)
  // Only what can be changed here. The handful that shows most comes first, the rest is one press away.
  const can = at ? docs.filter((d) => { const k = kindOf(d, now[d.name]); return k !== null && !(k === "callback" && d.required) }) : []
  const weight = (d: PropDoc) => { const k = kindOf(d, now[d.name]); return (k === "choice" ? 0 : k === "switch" ? 1 : k === "text" || k === "agent" ? 2 : k === "number" ? 3 : k === "callback" ? 6 : 4) }
  const order = [...can].sort((a, b) => weight(a) - weight(b))
  const cut = order.length > 7 ? 5 : order.length
  const row = (d: PropDoc) => <Row key={d.name} doc={d} value={now[d.name]} live={!!at} changed={!!change && d.name in change} onChange={(v) => play.set(at.id, d.name, v)} onClear={() => play.clear(at.id, d.name)} />
  return (
    <div className="@container grid grid-cols-[minmax(0,1fr)] gap-4">
      {parts.length > 1 && <Select value={part} onValueChange={choose}><SelectTrigger aria-label="Part" className="w-full font-mono text-[13px]"><SelectValue /></SelectTrigger><SelectContent>{parts.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent></Select>}
      {list.length > 1 && <div className="flex items-center justify-between gap-3 text-sm font-medium"><span id="which-one">Which one</span><Select value={at.id} onValueChange={(v) => setWhich({ ...which, [part]: v })}><SelectTrigger aria-labelledby="which-one" className="h-9 max-w-48"><SelectValue /></SelectTrigger><SelectContent>{list.map((i, n) => <SelectItem key={i.id} value={i.id}>{`${n + 1}. ${words(i) ?? part}`}</SelectItem>)}</SelectContent></Select></div>}
      {!at && <p className="text-sm text-quiet">{part} is not on the stage now. Open it there, or choose another demo, to change it.</p>}
      {at && !order.length && <p className="text-sm text-quiet">Everything here is given in code. See the props further down.</p>}
      {order.length > 0 && <ul role="list" aria-label="Props" key={at?.id ?? part} className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-10 @xl:grid-cols-2">{order.slice(0, cut).map(row)}</ul>}
      {order.length > cut && (
        <Disclosure key={`${at?.id}+`}>
          <DisclosureTrigger className="min-h-10 border-t border-border font-medium">{order.length - cut} more</DisclosureTrigger>
          <DisclosureContent><ul role="list" aria-label="More props" className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-10 @xl:grid-cols-2">{order.slice(cut).map(row)}</ul></DisclosureContent>
        </Disclosure>
      )}
    </div>
  )
}

/** The last thing a part told its owner. */
export function Heard({ play }: { play: Play }) {
  usePlay(play)
  const c = play.called
  if (!c) return null
  const say = (v: unknown): string => (typeof v === "string" ? `"${v.length > 40 ? `${v.slice(0, 38)}…` : v}"` : v === null || ["number", "boolean", "undefined"].includes(typeof v) ? String(v) : typeof v === "object" && plain(v) ? ((s) => (s.length > 60 ? `${s.slice(0, 58)}…` : s))(JSON.stringify(v)) : typeof v === "object" && v && "nativeEvent" in v ? "event" : "…")
  return <p key={c.at} role="status" className="tp-arrive flex min-w-0 items-center gap-2 text-[13px]"><Badge variant="outline">Called</Badge><code className="min-w-0 truncate font-mono">{c.name}({c.args.map(say).join(", ")})</code></p>
}
