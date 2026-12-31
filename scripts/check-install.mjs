/**
 * Installs the built registry into a clean Vite app the way a customer would:
 * stock shadcn neutral theme, a "~" alias instead of "@", the real shadcn CLI.
 * Then type-checks it, builds it, and scans a page of installed components.
 */
import { execFileSync, spawn } from "node:child_process"
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import path from "node:path"
import { chromium } from "playwright"
import { serve } from "./serve.mjs"

const app = path.resolve(".tmp/install")
rmSync(app, { recursive: true, force: true })
mkdirSync(`${app}/src/lib`, { recursive: true })
const write = (f, c) => writeFileSync(path.join(app, f), typeof c === "string" ? c : JSON.stringify(c, null, 2))
// Runs beside this process, which has to stay awake to serve the registry.
const run = (cmd, args, env = {}) => new Promise((ok, no) => {
  const p = spawn(cmd, args, { cwd: app, env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"] })
  let out = ""
  p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (out += d))
  p.on("close", (code) => (code ? no(new Error(`${cmd} ${args.join(" ")}\n${out.slice(-4000)}`)) : ok(out)))
})
const mine = JSON.parse(readFileSync("package.json", "utf8"))
const dev = (n) => mine.devDependencies[n]

write("package.json", { name: "customer", private: true, type: "module", dependencies: { react: mine.dependencies.react, "react-dom": mine.dependencies["react-dom"], clsx: mine.dependencies.clsx, "tailwind-merge": mine.dependencies["tailwind-merge"] }, devDependencies: Object.fromEntries(["vite", "@vitejs/plugin-react", "tailwindcss", "@tailwindcss/vite", "typescript", "@types/react", "@types/react-dom", "tw-animate-css"].map((n) => [n, dev(n)])) })
write("tsconfig.json", { compilerOptions: { target: "ES2022", lib: ["ES2023", "DOM", "DOM.Iterable"], module: "ESNext", moduleResolution: "bundler", jsx: "react-jsx", strict: true, noEmit: true, skipLibCheck: true, types: ["vite/client"], paths: { "~/*": ["./src/*"] } }, include: ["src"] })
write("vite.config.ts", `import { defineConfig } from "vite"\nimport react from "@vitejs/plugin-react"\nimport tailwind from "@tailwindcss/vite"\nimport path from "node:path"\nexport default defineConfig({ plugins: [react(), tailwind()], resolve: { alias: { "~": path.resolve(import.meta.dirname, "src") } } })\n`)
write("index.html", `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Customer app</title><link rel="icon" href="data:,"></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>`)
write("src/lib/utils.ts", readFileSync("src/lib/utils.ts", "utf8"))
// The stock neutral theme from "shadcn init".
const light = { background: "oklch(1 0 0)", foreground: "oklch(0.145 0 0)", card: "oklch(1 0 0)", "card-foreground": "oklch(0.145 0 0)", popover: "oklch(1 0 0)", "popover-foreground": "oklch(0.145 0 0)", primary: "oklch(0.205 0 0)", "primary-foreground": "oklch(0.985 0 0)", secondary: "oklch(0.97 0 0)", "secondary-foreground": "oklch(0.205 0 0)", muted: "oklch(0.97 0 0)", "muted-foreground": "oklch(0.556 0 0)", accent: "oklch(0.97 0 0)", "accent-foreground": "oklch(0.205 0 0)", destructive: "oklch(0.577 0.245 27.325)", border: "oklch(0.922 0 0)", input: "oklch(0.922 0 0)", ring: "oklch(0.708 0 0)" }
const dark = { background: "oklch(0.145 0 0)", foreground: "oklch(0.985 0 0)", card: "oklch(0.205 0 0)", "card-foreground": "oklch(0.985 0 0)", popover: "oklch(0.205 0 0)", "popover-foreground": "oklch(0.985 0 0)", primary: "oklch(0.922 0 0)", "primary-foreground": "oklch(0.205 0 0)", secondary: "oklch(0.269 0 0)", "secondary-foreground": "oklch(0.985 0 0)", muted: "oklch(0.269 0 0)", "muted-foreground": "oklch(0.708 0 0)", accent: "oklch(0.269 0 0)", "accent-foreground": "oklch(0.985 0 0)", destructive: "oklch(0.704 0.191 22.216)", border: "oklch(1 0 0 / 10%)", input: "oklch(1 0 0 / 15%)", ring: "oklch(0.556 0 0)" }
const vars = (o) => Object.entries(o).map(([k, v]) => `  --${k}: ${v};`).join("\n")
write("src/index.css", `@import "tailwindcss";\n@import "tw-animate-css";\n\n@custom-variant dark (&:is(.dark *));\n\n@theme inline {\n  --radius-lg: var(--radius);\n${Object.keys(light).map((k) => `  --color-${k}: var(--${k});`).join("\n")}\n}\n\n:root {\n  --radius: 0.625rem;\n${vars(light)}\n}\n\n.dark {\n${vars(dark)}\n}\n\n@layer base {\n  * { @apply border-border outline-ring/50; }\n  body { @apply bg-background text-foreground; }\n}\n`)

const registry = await serve(".tmp/registry")
execFileSync("node", ["scripts/build-registry.mjs", "--out", ".tmp/registry"], { stdio: "inherit", env: { ...process.env, REGISTRY_ADDRESS: `${registry.url}/{name}.json` } })
// Offline stand-in for ui.shadcn.com, which the CLI asks for its list of styles and namespaces.
mkdirSync(`${app}/stub/styles`, { recursive: true })
mkdirSync(`${app}/stub/colors`, { recursive: true })
write("stub/colors/neutral.json", { inlineColors: { light: {}, dark: {} }, cssVars: { light, dark }, inlineColorsTemplate: "", cssVarsTemplate: "" })
write("stub/registries.json", {}); write("stub/index.json", []); write("stub/styles/index.json", [{ name: "new-york", label: "New York" }]); 
const stub = await serve(`${app}/stub`)
write("components.json", { $schema: "https://ui.shadcn.com/schema.json", style: "new-york", rsc: false, tsx: true, tailwind: { config: "", css: "src/index.css", baseColor: "neutral", cssVariables: true, prefix: "" }, iconLibrary: "lucide", aliases: { components: "~/components", utils: "~/lib/utils", ui: "~/components/ui", lib: "~/lib", hooks: "~/hooks" }, registries: { "@troupe": `${registry.url}/{name}.json` } })

console.log("Installing the app")
await run("npm", ["install", "--no-audit", "--no-fund"])
console.log("Adding everything")
await run(path.resolve("node_modules/.bin/shadcn"), ["add", "@troupe/all", "--yes"], { REGISTRY_URL: stub.url })
const got = readdirSync(`${app}/src/components/troupe`)
console.log(`${got.length} component files, ${readdirSync(`${app}/src/lib/troupe`).length} library files, ${readdirSync(`${app}/src/hooks/troupe`).length} hooks`)
const left = got.filter((f) => /from "@\/(components|lib|hooks)/.test(readFileSync(`${app}/src/components/troupe/${f}`, "utf8")))
if (left.length) throw new Error(`Aliases were not rewritten in ${left.join(", ")}`)

write("src/main.tsx", `import { createRoot } from "react-dom/client"
import "./index.css"
import { AgentChat } from "~/components/troupe/agent-chat"
import { AvatarStudio } from "~/components/troupe/avatar-studio"
import { MissionControl } from "~/components/troupe/mission-control"
import { Badge } from "~/components/troupe/badge"
import { Button } from "~/components/troupe/button"
if (location.hash === "#dark") document.documentElement.classList.add("dark")
const nadia = { id: "nadia", name: "Nadia", role: "Studies massing" }
createRoot(document.getElementById("root")!).render(
  <main className="grid gap-8 p-6">
    <h1 className="text-xl">Customer app</h1>
    <div className="flex h-[40rem]"><AgentChat agent={nadia} status="ready" onSend={() => {}} messages={[{ id: "1", role: "user", parts: [{ type: "text", text: "Hello" }] }, { id: "2", role: "assistant", parts: [{ type: "reasoning", text: "One line." }, { type: "tool-search", toolCallId: "a", state: "output-available", input: { q: "beans" }, output: 3 }, { type: "text", text: "Hi **there**" }, { type: "tool-send", toolCallId: "b", state: "approval-requested", input: { to: "Guji" }, approval: { id: "x" } }] }]} /></div>
    <MissionControl fleet={[{ agent: nadia, state: "waiting", task: "Ask for samples" }, { agent: { id: "omar", name: "Omar" }, state: "working", task: "Reply to customers", progress: 40 }]} onOpen={() => {}} />
    <AvatarStudio name="Nadia" />
    <p className="flex gap-2"><Badge variant="success">Worked</Badge><Badge variant="warning">Blocked</Badge><Badge variant="destructive">Failed</Badge><Badge variant="outline">Draft</Badge><Button variant="destructive">Delete</Button></p>
  </main>
)
`)
console.log("Type-checking and building")
await run("npx", ["tsc", "--noEmit"])
await run("npx", ["vite", "build"])
const site = await serve(`${app}/dist`)
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {})
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8")
let bad = 0
for (const mode of ["light", "dark"]) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, reducedMotion: "reduce" })
  page.on("pageerror", (e) => (bad++, console.log(`${mode}: ${e.message}`)))
  await page.goto(`${site.url}/#${mode}`)
  await page.waitForSelector("[data-slot=avatar-studio]")
  // Let the last fade finish, or half-faded text is measured as low contrast.
  await page.waitForTimeout(700)
  await page.evaluate(axe)
  const found = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] })).violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(" ")} — ${(n.any[0] ?? n.all[0] ?? n.none[0])?.message}`)))
  bad += found.length
  for (const f of found) console.log(`${mode}: ${f}`)
  await page.screenshot({ path: `.tmp/install-${mode}.png`, fullPage: true })
}
await browser.close()
for (const s of [registry, stub, site]) s.close()
console.log(bad ? `${bad} problems` : "Installed, built and accessible in a stock shadcn project")
process.exit(bad ? 1 : 0)
