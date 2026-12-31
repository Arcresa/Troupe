/** Collects the code the website shows: every component's own source, and every demo as a complete example with its data and imports. */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { parse } from "@babel/parser"
import { format } from "prettier"

const KIT = "src/components/troupe"
const { items } = JSON.parse(readFileSync("registry.json", "utf8"))
/** Every file that an item installs, by item. */
const files = Object.fromEntries(items.map((i) => [i.name, (i.files ?? []).map((f) => f.path)]))
const sources = Object.fromEntries([...new Set(Object.values(files).flat())].filter((p) => existsSync(p)).map((p) => [p, readFileSync(p, "utf8")]))

/* ---------------------------------------------------------------- demos --- */

const read = (file) => {
  const code = readFileSync(file, "utf8")
  const ast = parse(code, { sourceType: "module", plugins: ["typescript", "jsx"] })
  const decls = new Map() // name → { text, uses }
  const imports = new Map() // local name → { from, name, type }
  for (const n of ast.program.body) {
    if (n.type === "ImportDeclaration") {
      for (const s of n.specifiers) imports.set(s.local.name, { from: n.source.value, name: s.type === "ImportNamespaceSpecifier" ? "*" : s.type === "ImportDefaultSpecifier" ? "default" : s.imported.name, type: n.importKind === "type" || s.importKind === "type" })
      continue
    }
    const d = n.type === "ExportNamedDeclaration" ? n.declaration : n
    if (!d) continue
    if (d.type === "VariableDeclaration") for (const v of d.declarations) for (const name of names(v.id)) decls.set(name, { text: `${d.kind} ${code.slice(v.start, v.end)}`, node: v })
    else if (d.id?.name) decls.set(d.id.name, { text: code.slice(d.start, d.end), node: d })
  }
  return { file, code, decls, imports }
}
const names = (id) => (id.type === "Identifier" ? [id.name] : id.type === "ObjectPattern" ? id.properties.flatMap((p) => names(p.value ?? p.argument)) : id.type === "ArrayPattern" ? id.elements.flatMap((e) => (e ? names(e) : [])) : [])
/** Every name a piece of code mentions. Names of properties and attributes don't count. */
function mentions(node, out = new Set()) {
  if (!node || typeof node !== "object") return out
  if (Array.isArray(node)) return node.forEach((n) => mentions(n, out)), out
  if (node.type === "Identifier" || node.type === "JSXIdentifier") out.add(node.name)
  for (const [k, v] of Object.entries(node)) {
    if (["loc", "start", "end", "extra", "leadingComments", "trailingComments", "innerComments"].includes(k)) continue
    if (k === "key" && !node.computed && node.type !== "JSXAttribute") continue
    if (k === "property" && !node.computed) continue
    if (node.type === "JSXAttribute" && k === "name") continue
    mentions(v, out)
  }
  return out
}
const modules = new Map()
const load = (file) => modules.get(file) ?? (modules.set(file, read(file)), modules.get(file))
const locate = (from, spec) => [".tsx", ".ts", ".stories.tsx"].map((e) => path.join(path.dirname(from), spec + e)).find((f) => existsSync(f))

const pieces = {}
/** Everything a piece of code needs, from this file and the ones it takes its data from. */
function gather(mod, node, seen, need) {
  for (const name of mentions(node)) {
    const d = mod.decls.get(name)
    const id = `${mod.file}#${name}`
    if (d && !seen.has(id)) {
      seen.add(id)
      gather(mod, d.node, seen, need)
      need.pieces.push(id)
      pieces[id] ??= d.text
    }
    const i = mod.imports.get(name)
    if (!i || seen.has(`${mod.file}@${name}`)) continue
    seen.add(`${mod.file}@${name}`)
    const file = i.from.startsWith(".") ? locate(mod.file, i.from) : null
    if (!file) need.imports.push([i.from, i.name, name, i.type])
    else {
      const other = load(file)
      const target = other.decls.get(i.name)
      if (!target) continue
      const key = `${file}#${i.name}`
      if (seen.has(key)) continue
      seen.add(key)
      gather(other, target.node, seen, need)
      need.pieces.push(key)
      pieces[key] ??= target.text
    }
  }
}
const pretty = (code) => format(code, { parser: "babel-ts", semi: false, printWidth: 100, trailingComma: "es5" }).then((s) => s.trimEnd())
const demos = {}
/** One demo: its function, and all that it needs. */
async function keep(ref, mod, fn, self) {
  const need = { pieces: [], imports: [] }
  gather(mod, fn, new Set([self]), need)
  const text = (n) => mod.code.slice(n.start, n.end)
  const body = fn.type === "Identifier" ? `return <${fn.name} />` : fn.body.type === "BlockStatement" ? mod.code.slice(fn.body.start + 1, fn.body.end - 1) : `return (${text(fn.body)})`
  demos[ref] = { imports: need.imports, pieces: need.pieces, body: await pretty(`export function Example() {${body}}`) }
}
const plain = load("site/play/bases.tsx")
for (const p of plain.decls.get("BASES").node.init.properties) await keep(`play/${p.key.name ?? p.key.value}`, plain, p.value, "BASES")
for (const f of readdirSync("stories").filter((f) => f.endsWith(".stories.tsx"))) {
  const mod = load(`stories/${f}`)
  const group = f.replace(".stories.tsx", "")
  for (const [name, d] of mod.decls) {
    const obj = d.node.init?.type === "ObjectExpression" ? d.node.init : null
    const render = obj?.properties.find((p) => p.key?.name === "render")
    if (!render) continue
    const fn = render.type === "ObjectMethod" ? render : render.value
    await keep(`${group}/${name}`, mod, fn, `${mod.file}#${name}`)
  }
}
for (const id of Object.keys(pieces)) pieces[id] = await pretty(pieces[id])

writeFileSync("site/code.json", JSON.stringify({ files, sources, demos, pieces }))
console.log(`${Object.keys(demos).length} demos and ${Object.keys(sources).length} files, ${Math.round(JSON.stringify({ sources, demos, pieces }).length / 1024)} kB`)
