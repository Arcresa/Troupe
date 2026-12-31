/** Opens and closes everything that folds, on the website where parts are drawn larger or smaller, and reads the height of every frame:
    nothing may grow past its own size, jump to it at the end, or shake on the way. */
import { readFile } from "node:fs/promises"
import { chromium } from "playwright"
import { serve } from "./serve.mjs"

const { components } = JSON.parse(await readFile("site/api.json", "utf8"))
const only = process.argv.slice(2)
const names = Object.keys(components).filter((n) => !only.length || only.includes(n))
const { url, close } = await serve("site/dist")
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {})
const problems = []
let folds = 0

await Promise.all([0, 1, 2, 3].map(async (lane) => {
  const page = await browser.newPage({ viewport: { width: lane % 2 ? 1100 : 1500, height: 950 } })
  await page.goto(url)
  for (const name of names.filter((_, i) => i % 4 === lane)) {
    await page.evaluate((n) => (location.hash = `components-${n}`), name)
    await page.waitForTimeout(1300)
    const count = await page.evaluate(() => (window.__t = [...document.querySelectorAll("main [aria-expanded]:not([aria-haspopup]):not([role=combobox]):not([role=treeitem]):not(:disabled)")].filter((b) => b.closest("[data-stage]") && b.getClientRects().length)).length)
    for (let i = 0; i < Math.min(count, 5); i++) {
      for (const way of ["first", "second"]) {
        const seen = await page.evaluate(async (i) => {
          const t = window.__t[i]
          if (!t?.isConnected) return null
          const from = t.getAttribute("aria-expanded")
          const at = []
          const root = t.closest('[data-state]:not(button, h2, h3, h4)')
          const gaps = []
          const start = performance.now()
          const id = () => t.getAttribute("aria-controls")
          let body = id() && document.getElementById(id())
          t.click()
          await new Promise((done) => {
            const read = () => {
              body = (id() && document.getElementById(id())) || body
              at.push([Math.round(performance.now() - start), body?.isConnected ? +body.getBoundingClientRect().height.toFixed(1) : 0])
              if (root) gaps.push(root.getBoundingClientRect().height - at.at(-1)[1])
              performance.now() - start < 650 ? requestAnimationFrame(read) : done()
            }
            requestAnimationFrame(read)
          })
          return { what: (t.getAttribute("aria-label") ?? t.textContent).trim().slice(0, 40), from, to: t.getAttribute("aria-expanded"), at, gap: gaps.length ? Math.max(...gaps) - Math.min(...gaps) : 0 }
        }, i)
        if (!seen || seen.from === seen.to) break
        const h = seen.at.map((a) => a[1])
        const end = h.at(-1)
        const top = Math.max(...h)
        if (!top) continue
        folds++
        const opening = seen.to === "true"
        if (opening && top > end + 1.5) problems.push(`${name}: "${seen.what}" grows to ${top} and falls back to ${end}`)
        if (seen.gap > 2) problems.push(`${name}: "${seen.what}" ${opening ? "opening" : "closing"}: what is around it moves by ${seen.gap.toFixed(1)} at once`)
        // The end must be soft: a big step after it had almost stopped is a jump.
        const steps = h.map((x, j) => (j ? x - h[j - 1] : 0))
        for (let j = 3; j < steps.length; j++) if (seen.at[j][0] > 150 && Math.abs(steps[j]) > 6 && Math.abs(steps[j]) > 3 * Math.abs(steps[j - 1]) + 2 && Math.abs(steps[j - 1]) < 4) { problems.push(`${name}: "${seen.what}" ${opening ? "opening" : "closing"} jumps ${h[j - 1]} → ${h[j]} after ${seen.at[j][0]} ms`); break }
      }
    }
  }
}))
await browser.close()
await close?.()
console.log(problems.join("\n"))
console.log(`${folds} folds watched, ${problems.length} problems`)
process.exit(problems.length ? 1 : 0)
