import * as React from "react"

/* This file makes its elements by hand. It is what the JSX runtime itself is made of. */

/** Components whose props can be changed on the page that is open. */
export const watched = new Map<unknown, string>()
/** Stands for a prop that is taken away. */
export const GONE = Symbol("gone")
/** Stands for "something is connected here", for a callback that only has to exist. */
export const CONNECTED = Symbol("connected")

export type Props = Record<string, unknown>
export interface Instance { id: string; part: string; props: Props; inner: boolean }
export interface Called { name: string; args: unknown[]; at: number }

/** One preview's own version of a demo: these props of this part are different from how the demo has them. */
export interface Twist { /** One part, or several with a space between them. */ part: string; set: Props | ((now: Props) => Props) }

/** What is on the stage, what was changed, and what it called. */
export class Play {
  constructor(public twist?: Twist) {}
  /** The props as this preview has them. */
  given(part: string | undefined, props: Props): Props {
    if (!this.twist || !part || !this.twist.part.split(" ").includes(part)) return props
    const { set } = this.twist
    return applied(props, typeof set === "function" ? set(props) : set)
  }
  instances = new Map<string, Instance>()
  changes: Record<string, Props> = {}
  tree: React.ReactNode = null
  called: Called | null = null
  version = 0
  private born = Date.now()
  private listeners = new Set<() => void>()
  private due = false
  subscribe = (f: () => void) => (this.listeners.add(f), () => void this.listeners.delete(f))
  read = () => this.version
  /** Tells everyone, once per tick. */
  tell(now = false) {
    const go = () => ((this.due = false), this.version++, this.listeners.forEach((f) => f()))
    if (now) return go()
    if (this.due) return
    this.due = true
    queueMicrotask(go)
  }
  report(i: Instance) {
    const old = this.instances.get(i.id)
    this.instances.set(i.id, i)
    if (!old || Object.keys({ ...old.props, ...i.props }).some((k) => typeof i.props[k] !== "function" && !Object.is(old.props[k], i.props[k]) && !React.isValidElement(i.props[k]))) this.tell()
  }
  leave(id: string) {
    this.instances.delete(id)
    this.tell()
  }
  set(id: string, name: string, value: unknown) {
    this.changes = { ...this.changes, [id]: { ...this.changes[id], [name]: value } }
    this.tell(true)
  }
  /** Back to how the demo had it. */
  clear(id: string, name?: string) {
    const { [id]: mine, ...rest } = this.changes
    if (name && mine) {
      const { [name]: _, ...left } = mine
      this.changes = Object.keys(left).length ? { ...rest, [id]: left } : rest
    } else this.changes = rest
    this.tell(true)
  }
  call(name: string, args: unknown[]) {
    // What a demo does by itself as it starts is not news.
    if (Date.now() - this.born < 500) return
    this.called = { name, args, at: Date.now() }
    this.tell()
  }
}
export const PlayContext = React.createContext<Play | null>(null)

/** onValueChange → value, onOpenChange → open. */
const controls = (name: string) => name.match(/^on([A-Z]\w*)Change$/)?.[1].replace(/^./, (c) => c.toLowerCase())

export function applied(props: Props, change?: Props): Props {
  if (!change) return props
  const out: Props = { ...props }
  for (const [k, v] of Object.entries(change)) {
    if (v === GONE) delete out[k]
    else out[k] = v === CONNECTED ? (props[k] ?? (() => {})) : v
  }
  return out
}

interface TunedProps extends Props { __part: React.ElementType; __id?: string }
export function Tuned({ __part, __id, ...props }: TunedProps) {
  const play = React.useContext(PlayContext)
  // Outside the stage it is just the part.
  return play && watched.has(__part) ? React.createElement(Live, { play, part: __part, id: __id, props }) : React.createElement(__part, props)
}
const same = (a: Props, b: Props) => Object.keys({ ...a, ...b }).every((k) => Object.is(a[k], b[k]))
function Live({ play, part, id: given, props: from }: { play: Play; part: React.ElementType; id?: string; props: Props }) {
  const own = React.useId()
  const id = given ?? own
  const change = React.useSyncExternalStore(play.subscribe, () => play.changes[id])
  const name = watched.get(part) ?? "Part"
  // Worked out anew only when the demo itself hands over something else.
  const last = React.useRef<[from: Props, to: Props] | null>(null)
  if (!last.current || !same(last.current[0], from)) last.current = [from, play.given(name, from)]
  const props = last.current[1]
  React.useLayoutEffect(() => play.report({ id, part: name, props, inner: !given }))
  React.useLayoutEffect(() => () => play.leave(id), [play, id])
  const now = applied(props, change)
  // Callbacks are heard on the way, and each keeps one identity while the part lives.
  const latest = React.useRef(now)
  latest.current = now
  const ears = React.useRef<Record<string, (...a: unknown[]) => unknown>>({})
  const drawn: Props = { ...now }
  for (const k of Object.keys(now)) {
    if (!/^on[A-Z]/.test(k) || typeof now[k] !== "function") continue
    drawn[k] = ears.current[k] ??= (...a) => {
      if (!/^on(Pointer|Mouse|Focus|Blur|Interact|Escape|OpenAuto|CloseAuto|Key|Scroll|Drag|Touch|Wheel|Paste|Composition)/.test(k)) play.call(k, a)
      const own = controls(k)
      if (own && ((play.changes[id] && own in play.changes[id]) || props[own] !== from[own])) play.set(id, own, a[0])
      return (latest.current[k] as ((...a: unknown[]) => unknown) | undefined)?.(...a)
    }
  }
  // A new starting value only counts when the part starts again.
  const start = change && Object.keys(change).filter((k) => /^default[A-Z]/.test(k)).map((k) => JSON.stringify(change[k])).join()
  return React.createElement(part, { key: start || "as-it-was", ...drawn })
}

/** Gives every changeable element in what a demo draws a lasting address, wherever it stands: among children or in a prop. */
export function addressed(node: unknown, at = "0"): unknown {
  if (Array.isArray(node)) {
    const out = node.map((n, i) => addressed(n, `${at}.${i}`))
    return out.some((n, i) => n !== node[i]) ? out : node
  }
  if (!node || typeof node !== "object") return node
  if (React.isValidElement<Props>(node)) {
    const next: Props = {}
    for (const [k, v] of Object.entries(node.props)) {
      const to = k === "__part" ? v : addressed(v, k === "children" ? at + "." : `${at}.${k}`)
      if (to !== v) next[k] = to
    }
    if (node.type === Tuned) next.__id = at
    if (!Object.keys(next).length) return node
    return Array.isArray(next.children) ? React.cloneElement(node, { ...next, children: undefined }, ...(next.children as React.ReactNode[])) : React.cloneElement(node, next)
  }
  if (Object.getPrototypeOf(node) !== Object.prototype) return node
  let changed = false
  const out: Props = {}
  for (const [k, v] of Object.entries(node)) {
    out[k] = addressed(v, `${at}.${k}`)
    changed ||= out[k] !== v
  }
  return changed ? out : node
}

/** Runs a demo, and keeps what it drew so that the code can be written from it. */
export function Host({ draw }: { draw: () => React.ReactNode }) {
  const play = React.useContext(PlayContext)
  const tree = play ? (addressed(draw()) as React.ReactNode) : draw()
  React.useLayoutEffect(() => {
    if (!play) return
    play.tree = tree
    play.tell()
  })
  return tree
}
