import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

/** The kit and its preview are built from the kit. A browser control may only be drawn in the part that is its home. */
const HOME: Record<string, string[]> = {
  button: ["button.tsx"], input: ["input.tsx", "input-group.tsx"], textarea: ["textarea.tsx", "input-group.tsx"], select: ["native-select.tsx"],
  label: ["label.tsx"], kbd: ["kbd.tsx"], hr: [], dialog: [], details: [], progress: [], meter: [],
}
const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === "dist" ? [] : walk(join(dir, e.name))) : e.name.endsWith(".tsx") ? [join(dir, e.name)] : []))
const files = [...walk("src/components/troupe"), ...walk("site"), ...walk("stories")]

describe("built from its own parts", () => {
  for (const [tag, home] of Object.entries(HOME))
    it(`<${tag}> is only drawn in ${home.join(" and ") || "no file"}`, () => {
      const found = files.filter((f) => !home.some((h) => f.endsWith(`/troupe/${h}`))).flatMap((f) =>
        [...readFileSync(f, "utf8").matchAll(new RegExp(`<${tag}(?=[\\s>/])[^\\n]*`, "g"))].filter((m) => !m[0].includes('type="file"')).map((m) => `${f}: ${m[0].slice(0, 80)}`))
      expect(found).toEqual([])
    })
  it("the preview takes nothing straight from Radix", () => {
    expect([...walk("site"), ...walk("stories")].filter((f) => /from "(radix-ui|@radix-ui)/.test(readFileSync(f, "utf8")))).toEqual([])
  })
  it("no part keeps the wheel from the page behind it", () => {
    // Even with nothing to scroll, such a surface stops the page under the pointer. Only what floats over the page may.
    const held = files.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/(\S*)overscroll-(y-)?(contain|none)/g)].filter((m) => !m[1].includes("popper")).map((m) => `${f}: ${m[0]}`))
    expect(held).toEqual([])
  })
})
