import * as React from "react"
import { applied, GONE, type Play, type Props, Tuned, watched } from "./tuned"

/* Writes what stands on the stage as code that can be pasted into a project. */

const modules = import.meta.glob<Record<string, unknown>>("../../src/components/troupe/*.tsx", { eager: true })
/** Every part the kit exports: what it is called and where it lives. Some are one thing under two names, such as the root of a dialog and of a sheet. */
export const KNOWN = new Map<unknown, [name: string, from: string][]>()
/** The parts of one file, by name. */
export const EXPORTS: Record<string, Record<string, unknown>> = {}
for (const [path, m] of Object.entries(modules)) {
  const file = path.split("/").at(-1)!.replace(".tsx", "")
  EXPORTS[file] = m
  for (const [name, x] of Object.entries(m)) if (/^[A-Z]/.test(name) && x && (typeof x === "function" || (typeof x === "object" && "$$typeof" in x))) KNOWN.set(x, [...(KNOWN.get(x) ?? []), [name, `@/components/troupe/${file}`]])
}

const pad = (n: number) => "  ".repeat(n)
const simple = (s: string) => !/["\n\\{}]/.test(s)
/** "(id: string, decision: X) => void" → "(id, decision) => {}" */
export function stub(type = "") {
  const inside = type.match(/^\((.*)\) => (.*)$/)
  if (!inside) return "() => {}"
  let depth = 0
  const top = [...inside[1]].map((c) => ("{(<[".includes(c) ? (depth++, c) : "})>]".includes(c) ? (depth--, c) : c === "," && !depth ? "\u0000" : c)).join("").split("\u0000")
  const names = top.map((p) => p.match(/^\s*(?:\.\.\.)?(\w+)/)?.[1]).filter(Boolean)
  const back = inside[2]
  return `(${names.join(", ")}) => ${back === "string" && names[0] ? `String(${names[0]})` : back.includes("ReactNode") ? "null" : "{}"}`
}

export interface Printed { code: string }
export function print(plays: Play[], home: string, alone: boolean, docOf: (part: string, prop: string) => { type: string; required: boolean } | undefined, longer = false): string {
  let play = plays[0]
  const imports = new Map<string, Set<string>>()
  const lifted: [name: string, code: string][] = []
  const strangers = new Set<string>()
  let empty = false
  /** Values that the owner has to keep, because the part says when they change. */
  const kept: [name: string, start: string][] = []
  const take = (name: string, from: string) => (imports.get(from) ?? imports.set(from, new Set()).get(from)!).add(name)

  const named = (x: unknown) => {
    const all = KNOWN.get(x)
    if (!all) return null
    const [name, from] = all.find(([, f]) => f.endsWith(`/${home}`)) ?? all.find(([, f]) => imports.has(f)) ?? all[0]
    return take(name, from), name
  }
  const nameOf = (type: unknown): string | null => {
    if (typeof type === "string") return type
    if (type === React.Fragment) return ""
    const known = named(type)
    if (known) return known
    const t = type as { displayName?: string; name?: string; render?: { displayName?: string } }
    const name = t.displayName ?? t.render?.displayName ?? t.name
    if (!name) return null
    // Icons are the only outside parts the demos use. They know their own name.
    if (typeof type === "object" && t.displayName && /^[A-Z]\w*$/.test(name)) return take(name, "lucide-react"), name
    const clean = name.replace(/\W.*$/, "")
    strangers.add(clean)
    return /^[A-Z]/.test(clean) ? clean : null
  }

  function value(v: unknown, depth: number, type?: string, heard = false): string {
    if (v === null) return "null"
    if (v === undefined) return "undefined"
    if (typeof v === "string") return JSON.stringify(v)
    if (typeof v === "number") return String(Math.round(v * 1000) / 1000)
    if (typeof v === "boolean") return String(v)
    if (typeof v === "function") {
      const known = named(v)
      if (!known && !heard) empty = true
      return known ?? stub(type)
    }
    if (typeof v === "symbol") return "() => {}"
    if (v instanceof Date) return `new Date(${JSON.stringify(v.toISOString().slice(0, 10))})`
    if (React.isValidElement(v)) return element(v, depth, true)
    if (Array.isArray(v)) {
      if (!v.length) return "[]"
      const all = v.slice(0, 24).map((x) => value(x, depth + 1))
      if (v.length > 24) all.push(`/* and ${v.length - 24} more */`)
      const line = `[${all.join(", ")}]`
      return line.length < 76 && !line.includes("\n") ? line : `[\n${all.map((x) => `${pad(depth + 1)}${x},`).join("\n")}\n${pad(depth)}]`
    }
    if (ArrayBuffer.isView(v) || Object.getPrototypeOf(v) !== Object.prototype) return "{} /* your own */"
    const all = Object.entries(v as object).filter(([, x]) => x !== undefined).map(([k, x]) => `${/^[a-zA-Z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${value(x, depth + 1)}`)
    if (!all.length) return "{}"
    const line = `{ ${all.join(", ")} }`
    return line.length < 90 && !line.includes("\n") ? line : `{\n${all.map((x) => `${pad(depth + 1)}${x},`).join("\n")}\n${pad(depth)}}`
  }

  function attribute(k: string, v: unknown, depth: number, part: string | null): string | null {
    if (v === undefined || k === "children" || k.startsWith("__") || v === GONE) return null
    const doc = part ? docOf(part, k) : undefined
    if (v === null && !doc?.required) return null
    if (v === true) return k
    if (typeof v === "string" && simple(v)) return `${k}="${v}"`
    const code = value(v, depth + 1, doc?.type, /^on[A-Z]/.test(k))
    // Long data is written above, where it can be read.
    if (code.length > 150 && typeof v === "object" && !React.isValidElement(v)) {
      const same = lifted.find(([, c]) => c === value(v, 0))
      if (same) return `${k}={${same[0]}}`
      let name = k.replace(/^default([A-Z])/, (_, c: string) => c.toLowerCase())
      while (lifted.some(([n]) => n === name)) name += "2"
      lifted.push([name, value(v, 0)])
      return `${k}={${name}}`
    }
    return `${k}={${code}}`
  }

  /** What stands between two tags, one entry for each line or block. */
  function inside(node: React.ReactNode, depth: number): string[] {
    if (node === null || node === undefined || typeof node === "boolean") return []
    if (typeof node === "string" || typeof node === "number") {
      const s = String(node)
      if (!s.trim()) return s ? ['{" "}'] : []
      return [simple(s) && !/[<>]/.test(s) && s === s.trim() ? s : `{${JSON.stringify(s)}}`]
    }
    if (Array.isArray(node)) return node.flatMap((n) => inside(n, depth))
    if (React.isValidElement(node)) return [element(node, depth)]
    if (typeof node === "function") return []
    return []
  }

  function element(el: React.ReactElement, depth: number, bare = false): string {
    let type: unknown = el.type
    let props = el.props as Props
    if (type === Tuned) {
      type = props.__part
      props = applied(play.given(watched.get(type), props), play.changes[props.__id as string])
    }
    const name = nameOf(type)
    if (name === null) return bare ? "null" : ""
    const mine: Record<string, string> = {}
    if (KNOWN.has(type)) {
      for (const [k, v] of Object.entries(props)) {
        const on = `on${k[0].toUpperCase()}${k.slice(1)}Change`
        if (v === undefined || typeof props[on] !== "function" || typeof v === "function" || React.isValidElement(v)) continue
        let state = k
        for (let n = 2; kept.some(([s]) => s === state) || lifted.some(([s]) => s === state); n++) state = `${k}${n}`
        kept.push([state, value(v, 1)])
        mine[k] = `${k}={${state}}`
        mine[on] = `${on}={set${state[0].toUpperCase()}${state.slice(1)}}`
      }
    }
    const attributes = Object.entries(props).map(([k, v]) => mine[k] ?? attribute(k, v, depth, name)).filter((a) => a !== null)
    if (type === React.Fragment && el.key !== null && el.key !== undefined) attributes.length = 0
    const kids = typeof props.children === "function" ? callback(props.children as (x: object) => unknown, depth) : inside(props.children as React.ReactNode, depth + 1)
    const flat = attributes.join(" ")
    const open = !attributes.length ? `<${name}` : flat.length + name.length + depth * 2 < 96 && !flat.includes("\n") ? `<${name} ${flat}` : `<${name}\n${attributes.map((a) => pad(depth + 1) + a).join("\n")}\n${pad(depth)}`
    if (!kids.length) return `${open}${open.endsWith(" ") || !attributes.length || !open.includes("\n") ? " " : ""}/>`.replace(/\n( *) \/>$/, "\n$1/>")
    const line = kids.join("")
    if (!open.includes("\n") && kids.length === 1 && !line.includes("\n") && open.length + line.length + name.length + depth * 2 < 104) return `${open}>${line}</${name}>`
    return `${open}>\n${kids.map((k) => pad(depth + 1) + k).join("\n")}\n${pad(depth)}</${name}>`
  }
  /** Field and its like hand something to the control inside. It is called once to see what comes of it. */
  function callback(f: (x: object) => unknown, depth: number): string[] {
    try {
      const given = { id: "\u0001id", "aria-describedby": "\u0001about" }
      const out = f(given)
      if (!React.isValidElement<Props>(out)) return ["{(control) => null}"]
      const { id: _, "aria-describedby": __, ...rest } = out.props
      const code = element(React.createElement(out.type as string, rest), depth + 1)
      return [`{(control) => ${code.replace(/^<([\w.]+)/, "<$1 {...control}")}}`]
    } catch {
      return ["{(value) => null}"]
    }
  }

  // A plain example stands in a box that only centres it. That box is left out, unless the part needs it to stand in.
  const rootOf = (p: Play) => {
    const box = p.tree as React.ReactElement<Props> | null
    return alone && React.isValidElement(box) && box.type === "div" && !/\brelative\b/.test(String(box.props.className)) && React.isValidElement(box.props.children) ? box.props.children : p.tree
  }
  const root = rootOf(play)
  // Several of the same next to each other: one after the other in the code as well.
  const top = plays.length > 1 ? `<>\n${plays.flatMap((p) => ((play = p), inside(rootOf(p), 3))).map((k) => pad(3) + k).join("\n")}\n${pad(2)}</>`
    : React.isValidElement(root) ? element(root, 2) : `<>\n${inside(root, 3).map((k) => pad(3) + k).join("\n")}\n${pad(2)}</>`
  if (kept.length) take("*", "react")
  const lines = [...imports].sort(([a], [b]) => ((a === "react") !== (b === "react") ? (a === "react" ? -1 : 1) : a.startsWith("@") === b.startsWith("@") ? a.localeCompare(b) : a.startsWith("@") ? 1 : -1)).map(([from, names]) => names.has("*") ? `import * as React from "react"` : `import { ${[...names].sort().join(", ")} } from "${from}"`)
  for (const s of strangers) if (new RegExp(`<${s}\\b`).test(top)) lines.push(`// <${s}> is made for this example. ${longer ? "The longer example has its code." : "Put your own there."}`)
  if (empty) lines.push(`// Functions are left empty here${longer ? ". The longer example has them written out." : ", for you to fill in."}`)
  return [lines.join("\n"), ...lifted.map(([n, c]) => `const ${n} = ${c}`), `export function Example() {\n${kept.map(([n, start]) => `  const [${n}, set${n[0].toUpperCase()}${n.slice(1)}] = React.useState${start === "[]" ? "<string[]>" : start === "null" ? "<string | null>" : ""}(${start})\n`).join("")}${kept.length ? "\n" : ""}  return (\n    ${top}\n  )\n}`].filter(Boolean).join("\n\n")
}
