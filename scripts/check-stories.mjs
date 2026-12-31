/**
 * Opens every story in the built Storybook, in six settings, and fails on:
 *   axe violations (WCAG 2.2 A and AA), page errors, console errors, sideways scrolling.
 * Usage: node scripts/check-stories.mjs [filter] [--shots]
 */
import { mkdir, readFile } from "node:fs/promises"
import { chromium } from "playwright"
import { serve } from "./serve.mjs"

const filter = process.argv[2]?.startsWith("--") ? undefined : process.argv[2]
const shots = process.argv.includes("--shots")
const axe = await readFile(new URL("../node_modules/axe-core/axe.min.js", import.meta.url), "utf8")
const { entries } = JSON.parse(await readFile("storybook-static/index.json", "utf8"))
const stories = Object.values(entries).filter((e) => e.type === "story" && (!filter || e.id.includes(filter)))
/** These stories break a part on purpose. React reports what its boundary caught. */
const EXPECTED = { "stress--broken-data": /reading 'rows'/, "parts-in-use--one-of-three": /has no rows/ }
const MODES = [
  { name: "light", globals: "theme:light", width: 1280 },
  { name: "dark", globals: "theme:dark", width: 1280 },
  { name: "stock", globals: "theme:stock", width: 1280 },
  { name: "stock-dark", globals: "theme:stock-dark", width: 1280 },
  { name: "rtl", globals: "dir:rtl", width: 900 },
  { name: "phone", globals: "theme:light", width: 375 },
  { name: "narrow", globals: "theme:light", width: 320 },
]
if (shots) await mkdir(".tmp/shots", { recursive: true })
const { url, close } = await serve("storybook-static")
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {})
const problems = []

await Promise.all(MODES.map(async (mode) => {
  const page = await browser.newPage({ viewport: { width: mode.width, height: 860 }, reducedMotion: "reduce" })
  let where = ""
  page.on("pageerror", (e) => problems.push(`${where}: page error: ${e.message}`))
  page.on("response", (r) => r.status() >= 400 && problems.push(`${where}: ${r.status()} ${r.url()}`))
  page.on("console", (m) => m.type() === "error" && !m.text().startsWith("Failed to load resource") && !(EXPECTED[where.split(" ")[0]]?.test(m.text())) && problems.push(`${where}: console: ${m.text().slice(0, 300)}`))
  for (const s of stories) {
    where = `${s.id} [${mode.name}]`
    await page.goto(`${url}/iframe.html?id=${s.id}&viewMode=story&globals=${mode.globals};a11y.manual:!true`)
    await page.waitForFunction(() => document.querySelector("#storybook-root")?.childElementCount > 0 || document.body.classList.contains("sb-show-errordisplay"), null, { timeout: 15000 })
    await page.waitForTimeout(250)
    // Half a fade is not a colour: everything that ends has to have ended.
    await page.evaluate(() => Promise.race([Promise.allSettled(document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime !== Infinity).map((a) => a.finished)), new Promise((r) => setTimeout(r, 2500))]))
    await page.evaluate(axe)
    const found = await page.evaluate(async () => {
      const r = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] })
      return r.violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(" ")} — ${(n.any[0] ?? n.all[0] ?? n.none[0])?.message ?? v.help}`))
    })
    problems.push(...found.map((f) => `${where}: ${f}`))
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    if (over > 1) problems.push(`${where}: scrolls sideways by ${over}px`)
    if (shots) await page.screenshot({ path: `.tmp/shots/${s.id}-${mode.name}.png` })
  }
  await page.close()
}))
await browser.close()
close()
for (const p of problems) console.log(p)
console.log(`${stories.length} stories × ${MODES.length} settings, ${problems.length} problems`)
process.exit(problems.length ? 1 : 0)
