/** Wheels down every page of the built website with the pointer resting on what is there, as people do, and reports where nothing moves although the page has more. */
import { chromium } from "playwright"
import { readFile } from "node:fs/promises"
import { serve } from "./serve.mjs"

const names = process.argv.slice(2)
const { items } = JSON.parse(await readFile("site/api.json", "utf8"))
const pages = names.length ? names : ["home", "ways", "apps", "pages", "avatars", "artworks", "components", "blocks", "motion", "pattern", "install", ...Object.keys(items).map((n) => `components-${n}`)]
const { url, close } = await serve("site/dist")
const b = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {})
let bad = 0
for (const [w, h] of [[720, 760], [1360, 800]]) {
const work = [...pages]
await Promise.all([1, 2, 3, 4].map(async () => {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: "reduce" })
  await p.goto(`${url}/#install`); await p.waitForTimeout(900)
  for (let n; (n = work.shift()); ) {
    await p.evaluate((n) => (location.hash = n), n); await p.waitForTimeout(500)
    const state = () => p.evaluate(() => {
      const v = [...document.querySelectorAll("main [data-radix-scroll-area-viewport]")].find((e) => e.clientHeight > innerHeight * 0.85 && e.scrollHeight > e.clientHeight + 50)
      const box = v ?? document.scrollingElement
      let sum = 0; for (const e of document.querySelectorAll("*")) sum += e.scrollTop
      return { at: box.scrollTop, max: box.scrollHeight - box.clientHeight, inner: sum }
    })
    await p.mouse.move(w * 0.45, h * 0.5)
    let still = 0, last = await state()
    for (let k = 0; k < 400 && last.at < last.max - 2; k++) {
      await p.mouse.wheel(0, 240); await p.waitForTimeout(30)
      const now = await state()
      still = now.inner === last.inner ? still + 1 : 0
      if (still >= 6) {
        const what = await p.evaluate(([x, y]) => { let e = document.elementFromPoint(x, y); while (e && !/auto|scroll/.test(getComputedStyle(e).overflowY)) e = e.parentElement; return e && `${e.dataset.slot ?? ""} ${e.getAttribute("aria-label") ?? e.className.toString().slice(0, 60)} ${e.scrollHeight - e.clientHeight} ${getComputedStyle(e).overscrollBehaviorY}` }, [w * 0.45, h * 0.5])
        console.log(`${n} [${w}]: the wheel stops at`, Math.round(now.at), "/", Math.round(now.max), "|", what); bad++
        await p.mouse.move(w - 4, h * 0.5); await p.mouse.wheel(0, 700); await p.waitForTimeout(60); const free = await state()
        if (free.at === now.at) break
        await p.mouse.move(w * 0.45, h * 0.5); still = 0; last = free; continue
      }
      last = now
    }
  }
  await p.close()
}))
}
console.log(`${pages.length} pages × 2 sizes, ${bad} places that hold the wheel`)
await b.close()
close()
process.exit(bad ? 1 : 0)
