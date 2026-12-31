import data from "../code.json"

type Import = [from: string, name: string, local: string, type: boolean]
const code = data as unknown as { files: Record<string, string[]>; sources: Record<string, string>; pieces: Record<string, string>; demos: Record<string, { imports: Import[]; pieces: string[]; body: string }> }

/** A demo with everything it needs: imports, data, state. */
export function fullExample(of: string): string | null {
  const d = code.demos[of]
  if (!d) return null
  const from = new Map<string, { name: string; types: string[]; values: string[] }>()
  for (const [f, name, local, type] of d.imports) {
    const at = from.get(f) ?? { name: "", types: [], values: [] }
    if (name === "*") at.name = `* as ${local}`
    else if (name === "default") at.name = local
    else (type ? at.types : at.values).push(name === local ? name : `${name} as ${local}`)
    from.set(f, at)
  }
  const lines = [...from].sort(([a], [b]) => Number(a.startsWith("@")) - Number(b.startsWith("@")) || Number(b === "react") - Number(a === "react") || a.localeCompare(b)).flatMap(([f, { name, types, values }]) => {
    const named = [...new Set([...types.map((t) => `type ${t}`), ...values])]
    return [...(name ? [`import ${name} from "${f}"`] : []), ...(named.length ? [`import { ${named.join(", ")} } from "${f}"`] : [])]
  })
  return [lines.join("\n"), ...new Set(d.pieces.map((p) => code.pieces[p])), d.body].join("\n\n")
}
/** The files an item puts into a project. */
export const filesOf = (name: string) => (code.files[name] ?? []).map((path) => ({ path: path.replace(/^src\//, ""), code: code.sources[path] ?? "" }))
