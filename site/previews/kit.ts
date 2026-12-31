import type { Props, Twist } from "../play/tuned"

/** One preview of a component: a name, a sentence, and what is shown. */
export interface Look {
  title: string
  /** What to notice, in one sentence. */
  about: string
  /** The story it starts from. The component's first one when left out. */
  of?: string
  /** Props that are different here. Written for the first part of the file that has them. */
  set?: Props | ((now: Props) => Props)
  /** The same thing several times, next to each other, once for each value of one prop. */
  each?: { prop: string; values: unknown[]; names?: string[] }
  /** Whose props are changed, when it is not the first part that has them. */
  part?: string
  /** How many stand next to each other. */
  cols?: 1 | 2 | 3 | 4
  /** The width it starts with. */
  device?: "tablet" | "phone"
}

/** A story as it is. */
export const story = (title: string, about: string, of: string): Look => ({ title, about, of })
/** The first story with some props changed. */
export const vary = (title: string, about: string, set: Look["set"], more: Partial<Look> = {}): Look => ({ title, about, set, ...more })
/** The first story once for every value. */
export const every = (title: string, about: string, prop: string, values: unknown[], more: Partial<Look> & { names?: string[] } = {}): Look => {
  const { names, ...rest } = more
  return { title, about, each: { prop, values, names }, ...rest }
}
/** A whole screen at the width of a phone. */
export const phone = (about: string, set?: Look["set"]): Look => ({ title: "On a phone", about, set, device: "phone" })
/** The part that knows most of the props a preview changes. The first one wins a tie. */
export const partFor = (look: Look, parts: [part: string, props: string[]][]) => {
  const props = look.each ? [look.each.prop] : typeof look.set === "object" ? Object.keys(look.set) : []
  return look.part ?? parts.map(([p, own]) => [p, own.filter((k) => props.includes(k)).length] as const).reduce((a, b) => (b[1] > a[1] ? b : a), [parts[0]?.[0] ?? "", -1] as const)[0]
}
/** What is drawn for a preview: once, or once for every value. */
export const twistsOf = (l: Look, part: string): { twist?: Twist; name?: string }[] => l.each
  ? l.each.values.map((v, i) => ({ twist: { part, set: (now) => ({ ...(typeof l.set === "function" ? l.set(now) : l.set), [l.each!.prop]: v }) }, name: l.each!.names?.[i] ?? String(v) }))
  : [{ twist: l.set && { part, set: l.set } }]
type Any = any // eslint-disable-line @typescript-eslint/no-explicit-any
/** Only the first few entries of a list prop. */
export const first = (prop: string, n: number) => (now: Any): Props => ({ [prop]: now[prop].slice(0, n) })
/** Changes every entry of a list prop. */
export const all = (prop: string, change: (entry: Any, i: number) => object) => (now: Any): Props => ({ [prop]: now[prop].map((e: Any, i: number) => ({ ...e, ...change(e, i) })) })
