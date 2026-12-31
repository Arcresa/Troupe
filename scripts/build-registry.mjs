/**
 * Builds the registry from the source.
 *
 *   node scripts/build-registry.mjs              writes registry.json, which the shadcn CLI reads straight from GitHub:
 *                                                npx shadcn@latest add Arcresa/Troupe/button
 *   node scripts/build-registry.mjs --out DIR    writes one file for every item, for the website:
 *                                                npx shadcn@latest add https://arcresa.github.io/Troupe/r/button.json
 *
 * The repository and the website are read from package.json. REGISTRY_ADDRESS changes how the items of the second kind refer to each other.
 */
import { execFileSync } from "node:child_process"
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import postcss from "postcss"
import { COMPONENTS, HOOKS, LIB } from "./registry-items.mjs"

const pkg = JSON.parse(readFileSync("package.json", "utf8"))
const out = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : null
const repo = new URL(pkg.repository.url).pathname.slice(1).replace(/\.git$/, "")
const ADDRESS = out ? (process.env.REGISTRY_ADDRESS ?? `${pkg.homepage}r/{name}.json`) : `${repo}/{name}`
const ref = (name) => ADDRESS.replace("{name}", name)

/* Dependencies come from import statements, so the registry can never disagree with the code. */
function read(paths, own) {
  const npm = new Set()
  const items = new Set()
  for (const p of paths) {
    for (const [, from] of readFileSync(p, "utf8").matchAll(/^(?:import|export)\s[^'"]*?from\s+"([^"]+)"/gms)) {
      if (from === "@/lib/utils" || from === "react") continue
      if (from.startsWith("@/lib/troupe/")) items.add(LIB.name)
      else if (from.startsWith("@/")) items.add(from.split("/").at(-1))
      else {
        const name = from.startsWith("@") ? from.split("/").slice(0, 2).join("/") : from.split("/")[0]
        const range = pkg.dependencies[name]
        if (!range) throw new Error(`${p} imports ${name}, which is not in package.json dependencies`)
        npm.add(`${name}@${range}`)
      }
    }
  }
  items.delete(own)
  return { ...(npm.size && { dependencies: [...npm].sort() }), ...(items.size && { registryDependencies: [...items].sort().map(ref) }) }
}

/* troupe.css → the css and cssVars fields. Nesting is kept, so @layer and @media survive the trip. */
function toObject(nodes) {
  const out = {}
  for (const n of nodes) {
    if (n.type === "decl") out[n.prop] = n.value.replace(/\s+/g, " ") + (n.important ? " !important" : "")
    else if (n.type === "comment") continue
    else {
      const key = (n.type === "atrule" ? `@${n.name} ${n.params}` : n.selector).replace(/\s+/g, " ")
      out[key] = { ...out[key], ...toObject(n.nodes) }
    }
  }
  return out
}
function cssFields(file) {
  const all = toObject(postcss.parse(readFileSync(file, "utf8")).nodes)
  const theme = Object.fromEntries(Object.entries(all["@theme inline"] ?? {}).map(([k, v]) => [k.slice(2), v]))
  const css = {}
  for (const [k, v] of Object.entries(all)) {
    if (k === "@theme inline") continue
    // Plain rules go in the base layer, so a project's own utilities can still win.
    if (k.startsWith("@")) css[k] = { ...css[k], ...v }
    else (css["@layer base"] ??= {})[k] = v
  }
  return { css, theme }
}
function themeVars(file) {
  const out = { light: {}, dark: {} }
  for (const n of postcss.parse(readFileSync(file, "utf8")).nodes)
    if (n.type === "rule") for (const d of n.nodes.filter((d) => d.type === "decl" && !d.prop.startsWith("--font"))) out[n.selector === ".dark" ? "dark" : "light"][d.prop.slice(2)] = d.value
  return out
}

const core = cssFields("src/styles/troupe.css")
const house = themeVars("src/styles/troupe-theme.css")
const only = (o, keys) => Object.fromEntries(keys.map((k) => [k, o[k]]))
/* Tokens the kit needs that a stock shadcn theme does not have. */
const EXTRA = ["success", "warning"]

for (const [dir, map] of [["src/components/troupe", COMPONENTS], ["src/hooks/troupe", HOOKS]])
  for (const f of readdirSync(dir)) if (!map[f.replace(/\.tsx?$/, "")]) throw new Error(`${dir}/${f} has no entry in registry-items.mjs`)

const libs = readdirSync("src/lib/troupe").map((f) => `src/lib/troupe/${f}`)
const items = [
  {
    name: LIB.name, type: "registry:lib", title: LIB.title, description: LIB.description, categories: [LIB.category],
    ...read(libs, LIB.name),
    files: libs.map((path) => ({ path, type: "registry:lib", target: `@lib/troupe/${path.split("/").at(-1)}` })),
    cssVars: {
      theme: { ...core.theme, "color-destructive-foreground": "var(--destructive-foreground)" },
      light: { ...only(house.light, EXTRA), "destructive-foreground": "#ffffff" },
      dark: { ...only(house.dark, EXTRA), "destructive-foreground": "#2b0503" },
    },
    css: core.css,
  },
  ...Object.entries(HOOKS).map(([name, [title, description]]) => {
    const path = `src/hooks/troupe/${name}.ts`
    return { name, type: "registry:hook", title, description, categories: ["foundation"], ...read([path], name), files: [{ path, type: "registry:hook", target: `@hooks/troupe/${name}.ts` }] }
  }),
  ...Object.entries(COMPONENTS).map(([name, [title, description, category]]) => {
    const path = `src/components/troupe/${name}.tsx`
    const deps = read([path], name)
    // Everything is coloured by the core tokens, even files that do not import from it.
    deps.registryDependencies = [...new Set([ref(LIB.name), ...(deps.registryDependencies ?? [])])]
    return { name, type: category === "blocks" ? "registry:block" : "registry:component", title, description, categories: [category], ...deps, files: [{ path, type: "registry:component", target: `@components/troupe/${name}.tsx` }] }
  }),
  { name: "all", type: "registry:item", title: "All of Troupe", description: "Every component, block and hook. Keeps your current theme.", categories: ["foundation"], registryDependencies: Object.keys(COMPONENTS).map(ref) },
  { name: "font-mona-sans", type: "registry:font", title: "Mona Sans", categories: ["theme"], font: { family: "'Mona Sans Variable', sans-serif", provider: "google", import: "Mona_Sans", variable: "--font-sans", subsets: ["latin"], dependency: "@fontsource-variable/mona-sans" } },
  { name: "font-hubot-sans", type: "registry:font", title: "Hubot Sans", categories: ["theme"], font: { family: "'Hubot Sans Variable', sans-serif", provider: "google", import: "Hubot_Sans", variable: "--font-heading", subsets: ["latin"], dependency: "@fontsource-variable/hubot-sans" } },
  { name: "theme", type: "registry:theme", title: "Troupe theme", description: "The house look: black, white and concrete with one redline colour. Replaces your theme colours.", categories: ["theme"], cssVars: house, css: cssFields("src/styles/troupe-theme.css").css["@layer base"][".font-heading"] ? { "@layer base": cssFields("src/styles/troupe-theme.css").css["@layer base"] } : undefined },
]
const names = items.map((i) => i.name)
for (const i of items) for (const d of i.registryDependencies ?? []) if (!names.some((n) => ref(n) === d)) throw new Error(`${i.name} depends on unknown item ${d}`)

const text = JSON.stringify({ $schema: "https://ui.shadcn.com/schema/registry.json", name: "troupe", homepage: pkg.homepage, items }, null, 2) + "\n"
if (!out) {
  writeFileSync("registry.json", text)
  execFileSync("npx", ["shadcn", "registry", "validate"], { stdio: "inherit" })
  console.log(`${items.length} items in registry.json`)
} else {
  // The CLI reads the sources from beside the list, so the list for the website is here for a moment.
  const list = "registry.site.json"
  writeFileSync(list, text)
  try {
    rmSync(out, { recursive: true, force: true })
    execFileSync("npx", ["shadcn", "build", list, "--output", out], { stdio: "inherit" })
  } finally {
    rmSync(list)
  }
  console.log(`${items.length} items, ${readdirSync(out).length} files in ${out}`)
}
