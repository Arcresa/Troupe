/** Looks at every preview of every component on the website: each must draw something, differ from its neighbours, and have code.
    With --shots, a picture of each goes to .tmp/previews. */
import { mkdir, readFile } from "node:fs/promises"
import { chromium } from "playwright"
import { serve } from "./serve.mjs"

const { components } = JSON.parse(await readFile("site/api.json", "utf8"))
const args = process.argv.slice(2)
const shots = args.includes("--shots")
const only = args.filter((a) => !a.startsWith("--"))
const names = Object.keys(components).filter((n) => !only.length || only.includes(n))
if (shots) await mkdir(".tmp/previews", { recursive: true })
const { url, close } = await serve("site/dist")
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {})
const problems = []
let seen = 0
await Promise.all([0, 1, 2].map(async (lane) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" })
  let where = ""
  page.on("pageerror", (e) => problems.push(`${where}: ${e.message.slice(0, 200)}`))
  page.on("console", (m) => m.type() === "error" && problems.push(`${where}: ${m.text().slice(0, 200)}`))
  await page.goto(url)
  for (const name of names.filter((_, i) => i % 3 === lane)) {
    where = name
    await page.evaluate((n) => (location.hash = `components-${n}`), name)
    await page.waitForFunction((n) => document.querySelector(`main h1`) && document.querySelectorAll("[data-preview]").length && location.hash === `#components-${n}`, name)
    const list = page.locator("[data-preview]")
    const drawn = new Map()
    for (let i = 0; i < (await list.count()); i++) {
      const one = list.nth(i)
      await one.evaluate((el) => el.scrollIntoView({ block: "start" }))
      await one.locator("[data-stage]").first().waitFor({ timeout: 8000 }).catch(() => problems.push(`${name}: preview ${i + 1} never appears`))
      await page.waitForTimeout(shots ? 420 : 160)
      const title = await one.locator("h2").first().innerText()
      where = `${name}, “${title}”`
      const got = await one.evaluate((el) => {
        const stages = [...el.querySelectorAll("[data-stage]")]
        const tall = Math.max(...stages.map((s) => s.getBoundingClientRect().height))
        const inside = stages.map((s) => s.innerHTML.replace(/radix-[^"]*|_r_\w+_|«\w+»|:r\w+:/g, "").replace(/ style="[^"]*"/g, (m) => m)).join("")
        // Dots on a canvas are a difference as well.
        const dots = stages.flatMap((s) => [...s.querySelectorAll("canvas")]).slice(0, 4).map((c) => { try { return c.toDataURL().length + c.toDataURL().slice(-60) } catch { return "" } }).join()
        const wide = stages.some((s) => s.closest("[class*='group/room']") && s.scrollWidth > s.clientWidth + 12)
        return { tall, inside: inside + dots + el.querySelector("[role=separator]")?.getAttribute("aria-valuenow"), broken: /this combination of props/i.test(el.textContent), wide }
      })
      seen++
      if (got.broken) problems.push(`${where}: is broken`)
      if (got.tall < 2) problems.push(`${where}: draws nothing`)
      if (got.wide) problems.push(`${where}: is wider than its place`)
      if (drawn.has(got.inside)) problems.push(`${where}: looks the same as “${drawn.get(got.inside)}”`)
      drawn.set(got.inside, title)
      if (shots) await one.screenshot({ path: `.tmp/previews/${name}~${i}.png` }).catch(() => {})
      await one.getByRole("radio", { name: "Code", exact: true }).click({ timeout: 4000 }).catch(() => problems.push(`${where}: has no code`))
      await page.waitForTimeout(60)
      const code = await one.locator("[data-code=now] code").first().textContent({ timeout: 3000 }).catch(() => "")
      if (!/export (default )?function Example/.test(code)) problems.push(`${where}: shows no code`)
      if (/[={ ]undefined[ ,}]|\[object/.test(code)) problems.push(`${where}: odd code: ${code.match(/.*([={ ]undefined[ ,}]|\[object).*/)[0].trim().slice(0, 100)}`)
      await one.getByRole("radio", { name: "Preview", exact: true }).click({ timeout: 4000 }).catch(() => {})
    }
  }
  await page.close()
}))
await browser.close()
close()
problems.forEach((p) => console.log(p))
console.log(`${names.length} components, ${seen} previews, ${problems.length} problems`)
process.exit(problems.length ? 1 : 0)
