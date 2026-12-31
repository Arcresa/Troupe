/** Tries every control of every component on the website: each choice, each switch. Nothing may break, and the code must follow. */
import { readFile } from "node:fs/promises"
import { chromium } from "playwright"
import { serve } from "./serve.mjs"

const { components } = JSON.parse(await readFile("site/api.json", "utf8"))
const only = process.argv[2]
const names = Object.keys(components).filter((n) => components[n].length && (!only || n.includes(only)))
const { url, close } = await serve("site/dist")
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {})
const problems = []
let tried = 0
let controls = 0
const bare = []
await Promise.all([0, 1, 2].map(async (k) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" })
  let where = ""
  page.on("pageerror", (e) => problems.push(`${where}: ${e.message.slice(0, 200)}`))
  await page.goto(url)
  await page.waitForTimeout(600)
  await page.evaluate((n) => (location.hash = `components-${n}`), names[k] ?? names[0])
  const first = page.locator("[data-preview]").first()
  for (const name of names.filter((_, i) => i % 3 === k)) {
    where = name
    const stuck = setTimeout(() => (console.log(`${name} hangs`), process.exit(1)), 40000)
    await page.evaluate((n) => (location.hash = `components-${n}`), name)
    await page.waitForFunction((n) => location.hash === `#components-${n}` && window.troupePlay?.tree, name)
    await page.waitForTimeout(350)
    // Several next to each other can't be adjusted. Everything else can.
    if (await first.getByRole("button", { name: "Adjust", exact: true }).count()) {
      await first.getByRole("button", { name: "Adjust", exact: true }).click()
      const more = first.locator("[data-tuning]").getByRole("button", { name: /^\d+ more$/ })
      if (await more.count()) await more.click()
    }
    await page.waitForTimeout(60)
    const found = await page.evaluate(async (parts) => {
      const play = window.troupePlay
      const wait = (ms = 30) => new Promise((r) => setTimeout(r, ms))
      const broken = () => /this combination of props/i.test(document.querySelector("main")?.textContent ?? "")
      const out = { tried: 0, controls: document.querySelectorAll("[data-prop]").length, bad: [], on: play.instances.size }
      if (broken()) out.bad.push("is broken from the start")
      for (const part of parts) {
        const all = [...play.instances.values()].filter((i) => i.part === part.name)
        const it = all.find((i) => !i.inner) ?? all[0]
        if (!it) continue
        for (const p of part.props) {
          if (p.name === "asChild" || ["locale", "currency"].includes(p.name)) continue
          const values = p.options ?? (p.type === "boolean" ? [true, false] : /^number( |$)/.test(p.type) ? [1, 7] : /^(string|ReactNode)$/.test(p.type) ? ["A few other words"] : [])
          for (const v of values) {
            play.set(it.id, p.name, v)
            await wait()
            out.tried++
            if (broken()) out.bad.push(`${part.name}.${p.name} = ${JSON.stringify(v)} breaks it`)
          }
          play.clear(it.id, p.name)
          await wait(10)
        }
      }
      return out
    }, components[name])
    await first.getByRole("radio", { name: "Code", exact: true }).click()
    await page.waitForTimeout(260)
    found.code = await page.evaluate(() => document.querySelector("[data-code=now] code")?.textContent ?? "")
    clearTimeout(stuck)
    tried += found.tried
    controls += found.controls
    problems.push(...found.bad.map((b) => `${name}: ${b}`))
    if (!/export function Example/.test(found.code)) problems.push(`${name}: shows no code`)
    if (/undefined|\[object/.test(found.code)) problems.push(`${name}: odd code: ${found.code.match(/.*(undefined|\[object).*/)[0].trim().slice(0, 120)}`)
    if (!found.on) bare.push(name)
  }
}))
problems.forEach((p) => console.log(p))
console.log(`${names.length} components, ${controls} props listed, ${tried} changes tried, ${problems.length} problems.${bare.length ? ` Nothing to change on: ${bare.join(", ")}.` : ""}`)
await browser.close()
close()
process.exit(problems.length ? 1 : 0)
